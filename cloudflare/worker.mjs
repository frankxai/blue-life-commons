// Pages are static assets. This Worker only answers what matches no asset (the
// 404 page) and rebuilds the site on the cron in wrangler.jsonc, because the
// /guardian figures are fetched at build time and promise a six-hour refresh.
export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request)
  },
  async scheduled(_event, env) {
    const response = await fetch(env.DEPLOY_HOOK_URL, { method: "POST" })
    if (!response.ok) throw new Error(`Deploy hook returned ${response.status}`)
  },
}
