import { withRange } from "./range.mjs"
import videoSizes from "./video-sizes.json"

// Pages are static assets. This Worker only answers videos (run_worker_first in
// wrangler.jsonc) and what matches no asset (the 404 page), and rebuilds the site on the cron in wrangler.jsonc, because the
// /guardian figures are fetched at build time and promise a six-hour refresh.
export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request)
    const size = videoSizes[new URL(request.url).pathname]
    return size ? withRange(request, response, size) : response
  },
  async scheduled(_event, env) {
    const response = await fetch(env.DEPLOY_HOOK_URL, { method: "POST" })
    if (!response.ok) throw new Error(`Deploy hook returned ${response.status}`)
  },
}
