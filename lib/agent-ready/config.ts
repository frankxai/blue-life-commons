import type { SiteConfig } from './index'

/**
 * Site config for agent-ready. Fields marked _generated are seeds from
 * properties.graph.json and the live page. A human owns the summary and the
 * contact; a guessed inbox here becomes a false disclosure on every manifest.
 */
const config: SiteConfig = {
  "id": "blue-life-commons",
  "name": "Blue Life Commons",
  "canonical": "https://bluelifecommons.org",
  "summary": "An open, source-led commons of ocean intelligence. Records publish with citations, explicit review state, rights metadata, and Git history under a CC BY 4.0 license.",
  "summarySource": "measured:meta-description",
  "audience": null,
  "status": "live",
  "contact": null,
  "contactSource": "unpublished",
  "offers": [],
  "pages": [],
  "surfaces": {},
  "_generated": {
    "at": "2026-12-09",
    "from": "properties.graph.json + logs/readiness/latest.json",
    "tier": "tier-3",
    "brand": "Blue Life Commons",
    "repo": "repos/blue-life-commons",
    "readinessPct": 71,
    "readinessGrade": "B",
    "note": "summary, audience and contact are seeds. Replace contact with a real inbox before deploying; a config with an unmonitored address is a disclosure that fails."
  }
}

export default config
