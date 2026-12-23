import assert from "node:assert/strict"
import fs from "node:fs"
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"
import cloudflareImageLoader from "../cloudflare/image-loader.mjs"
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
