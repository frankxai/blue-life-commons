import assert from "node:assert/strict"
import fs from "node:fs"
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"
import cloudflareImageLoader from "../cloudflare/image-loader.mjs"
import { withRange } from "../cloudflare/range.mjs"
import nextConfig from "../next.config.mjs"

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8")

test("cloudflare/_headers carries every header next.config.mjs sets", async () => {
  const lines = (await read("cloudflare/_headers")).split("\n").map((line) => line.trim())
  for (const { headers } of await nextConfig.headers()) {
    for (const { key, value } of headers) {
      assert.ok(lines.includes(`${key}: ${value}`), `missing in cloudflare/_headers: ${key}`)
    }
  }
})

test("wrangler.jsonc allows every remote image source next.config.mjs allows", async () => {
  const wrangler = await read("wrangler.jsonc")
  for (const { hostname, pathname = "" } of nextConfig.images.remotePatterns) {
    assert.ok(wrangler.includes(`"${hostname}${pathname.replace("**", "")}"`), hostname)
  }
})

test("image loader builds Cloudflare URLs for local and remote sources", () => {
  const options = "width=828,quality=75,fit=scale-down,format=webp,onerror=redirect"
  assert.equal(
    cloudflareImageLoader({ src: "/images/a.png", width: 828 }),
    `/cdn-cgi/image/${options}/images/a.png`,
  )
  assert.equal(
    cloudflareImageLoader({ src: "https://example.com/a.jpg", width: 828 }),
    `/cdn-cgi/image/${options}/https://example.com/a.jpg`,
  )
})

function renderPrivacy(staticExport) {
  const require = createRequire(import.meta.url)
  const source = fs.readFileSync(new URL("../app/privacy/page.tsx", import.meta.url), "utf8")
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } })
  const passthrough = ({ children }) => children ?? null
  const load = (id) => (id.startsWith("@/") ? { ArrowRight: passthrough, ButtonLink: passthrough, Container: passthrough, SectionHeading: passthrough } : require(id))
  const page = {}
  process.env.STATIC_EXPORT = staticExport
  try {
    new Function("require", "exports", outputText)(load, page)
    return renderToStaticMarkup(page.default())
  } finally {
    delete process.env.STATIC_EXPORT
  }
}

test("/privacy names the host of the build it is in", () => {
  const cloudflare = renderPrivacy("1")
  assert.match(cloudflare, /Cloudflare hosts and delivers this website/)
  assert.doesNotMatch(cloudflare, /Vercel hosts and delivers this website/)
  const vercel = renderPrivacy("")
  assert.match(vercel, /Vercel hosts and delivers this website/)
  assert.doesNotMatch(vercel, /Cloudflare/)
})

// Workers has this class and Node does not. It fails, as in Workers, on a wrong length.
globalThis.FixedLengthStream ??= class extends TransformStream {
  constructor(length) {
    let seen = 0
    super({
      transform(chunk, controller) {
        seen += chunk.length
        controller.enqueue(chunk)
      },
      flush() {
        assert.equal(seen, length)
      },
    })
  }
}

async function requestVideo(headers = {}, { method = "GET", status = 200 } = {}) {
  const chunks = ["0123", "4567", "89"].map((text) => new TextEncoder().encode(text))
  const body = method === "HEAD" || status === 304 ? null : ReadableStream.from(chunks)
  const asset = new Response(body, {
    status,
    headers: { "Content-Type": "video/mp4", ETag: '"v1"', "X-Frame-Options": "DENY" },
  })
  const request = new Request("https://example.com/media/a.mp4", { method, headers })
  const response = withRange(request, asset, 10)
  return {
    status: response.status,
    range: response.headers.get("Content-Range"),
    accept: response.headers.get("Accept-Ranges"),
    frame: response.headers.get("X-Frame-Options"),
    text: await response.text(),
  }
}

test("a video answers one byte range with 206", async () => {
  for (const [header, range, text] of [
    ["bytes=0-1", "bytes 0-1/10", "01"],
    ["bytes=3-8", "bytes 3-8/10", "345678"],
    ["bytes=4-7", "bytes 4-7/10", "4567"],
    ["bytes=7-", "bytes 7-9/10", "789"],
    ["bytes=-3", "bytes 7-9/10", "789"],
    ["bytes=-50", "bytes 0-9/10", "0123456789"],
    ["bytes=8-99", "bytes 8-9/10", "89"],
  ]) {
    const expected = { status: 206, range, accept: "bytes", frame: "DENY", text }
    assert.deepEqual(await requestVideo({ Range: header }), expected, header)
  }
})

test("a range past the end of a video is a 416", async () => {
  for (const header of ["bytes=10-", "bytes=99-100", "bytes=-0"]) {
    const expected = { status: 416, range: "bytes */10", accept: "bytes", frame: "DENY", text: "" }
    assert.deepEqual(await requestVideo({ Range: header }), expected, header)
  }
})

test("a video is sent whole without one valid, current range", async () => {
  const whole = { status: 200, range: null, accept: "bytes", frame: "DENY", text: "0123456789" }
  assert.deepEqual(await requestVideo(), whole)
  for (const header of ["bytes=0-1,4-5", "bytes=5-2", "bytes=-", "items=0-1"]) {
    assert.deepEqual(await requestVideo({ Range: header }), whole, header)
  }
  assert.deepEqual(await requestVideo({ Range: "bytes=0-1", "If-Range": '"old"' }), whole)
  assert.equal((await requestVideo({ Range: "bytes=0-1", "If-Range": '"v1"' })).status, 206)
  assert.equal((await requestVideo({ Range: "bytes=0-1" }, { method: "HEAD" })).status, 200)
  assert.equal((await requestVideo({ Range: "bytes=0-1" }, { status: 304 })).status, 304)
})

test("only videos run the Worker before the static files", async () => {
  assert.match(await read("wrangler.jsonc"), /"run_worker_first": \["\/media\/\*\.mp4"\]/)
})
