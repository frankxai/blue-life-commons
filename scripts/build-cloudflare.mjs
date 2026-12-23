// Static export for Cloudflare Workers assets. Vercel keeps using `npm run build`.
import { spawnSync } from "node:child_process"
import { copyFileSync, globSync, rmSync, statSync, writeFileSync } from "node:fs"

// A restored build cache would hand a scheduled rebuild the old /guardian figures.
rmSync(".next/cache/fetch-cache", { recursive: true, force: true })

const build = spawnSync("npm", ["run", "build"], {
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1" },
  shell: process.platform === "win32",
})
if (build.status !== 0) process.exit(build.status ?? 1)

copyFileSync("cloudflare/_headers", "out/_headers")

// The assets binding does not tell the Worker how long a file is, and Content-Range needs it.
const videos = globSync("media/**/*.mp4", { cwd: "out" })
const sizes = videos.map((path) => [`/${path.replaceAll("\\", "/")}`, statSync(`out/${path}`).size])
writeFileSync("cloudflare/video-sizes.json", JSON.stringify(Object.fromEntries(sizes)))
