import type { Artifact } from "./types"

export const measures = {
  ocean_plastic_kg: ["Ocean plastic recovered", "kg", "Record plastic collected at sea. Include a scale ticket, tare, moisture basis and destination."],
  shoreline_plastic_kg: ["Shoreline plastic collected", "kg", "Weigh sorted plastic separately from mixed waste. Include the tare, moisture basis and handover record."],
  river_plastic_kg: ["River plastic intercepted", "kg", "Include the collection log, plastic-only weight and destination. Keep interception separate from ocean removal."],
  coral_survivors_12m: ["Coral colonies alive at 12 months", "colonies", "Identify the cohort, original count, losses and follow-up method. Count each surviving colony once."],
  whale_risk_actions: ["Whale risk reduction actions", "actions", "Document a completed measure such as a vessel routing change. Describe the risk and evidence of implementation. Never infer whales saved."],
  fish_surveys: ["Fish surveys completed", "surveys", "Include species, survey effort and sampling method. Compare biomass or density only across comparable surveys."],
  habitat_restored_ha: ["Habitat restored", "ha", "Specify the habitat, baseline condition, recovery threshold and follow-up survey. Exclude overlapping areas and planned work."],
} as const

export type Measure = keyof typeof measures
export const measureIds = Object.keys(measures) as Measure[]
export const ledger = "https://bluelifecommons.org/impact"

export type Measurement = {
  event_id: string
  metric: Measure
  unit: string
  value: number
  observed_on: string
  operator: string
  commons_role: string
  method: string
  evidence: string
  consent: boolean
  rights: boolean
  non_overlapping: boolean
}

export function acceptsValue(id: Measure, value: number) {
  const scale = ["kg", "ha"].includes(measures[id][1]) ? 1000 : 1
  const ticks = Math.round(value * scale)
  return value >= 0 && Number.isSafeInteger(ticks) && ticks / scale === value
}

export function publicLink(raw: string) {
  try {
    const url = new URL(raw)
    return raw.length <= 2048 && url.protocol === "https:" && !url.username && !url.password &&
      !url.search && !url.hash && url.href === raw
  } catch {
    return false
  }
}

function complete(a: Artifact) {
  const review = a.review
  return Boolean((a.status === "approved" || a.status === "published") &&
    a.impact?.claim?.trim() && a.sources.length &&
    review?.editor === "approved" && review.science === "approved" &&
    (review.ethics === "approved" || review.ethics === "not-applicable"))
}

type Receipt = { eventId: string; source: string; artifact: string; value: number }
type Outcome = { id: Measure; unit: string; value: number | null; receipts: Receipt[] }
export type Summary = { schemaVersion: 1; ledger: string; outcomes: Outcome[] }

function validDate(date: string) {
  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date
}

function reviewed(a: Artifact, m: Measurement) {
  return complete(a) && a.type === "dataset-card" &&
    /^\/research\/[a-z0-9-]+$/.test(a.href) && a.sensitivity?.tier === "public" &&
    a.review?.ethics === "approved" && a.license === "CC-BY-4.0" &&
    m.consent === true && m.rights === true && m.non_overlapping === true &&
    [m.operator, m.commons_role, m.method].every(x => typeof x === "string" && x.trim()) &&
    typeof m.event_id === "string" && /^[a-z0-9][a-z0-9_-]{0,95}$/.test(m.event_id) &&
    validDate(m.observed_on) && validDate(a.last_verified ?? "") &&
    m.observed_on <= a.last_verified! && a.last_verified! <= new Date().toISOString().slice(0, 10) &&
    publicLink(m.evidence) && a.sources.some(s => s.url === m.evidence && (s.tier === 1 || s.tier === 2)) &&
    measureIds.includes(m.metric) && m.unit === measures[m.metric][1] && acceptsValue(m.metric, m.value)
}

export function clearedClaim(a: Artifact) {
  const m = a.impact?.measurement
  return m === undefined ? complete(a) : Boolean(m && reviewed(a, m))
}

// Duplicate approved records must be reconciled, never silently summed or resolved by file order.
export function reviewedImpact(artifacts: Artifact[]): Summary {
  const used = new Set<string>()
  const rows: { metric: Measure; receipt: Receipt }[] = []
  for (const a of artifacts) {
    const m = a.impact?.measurement
    if (!m || !reviewed(a, m)) continue
    for (const key of [m.event_id, a.href, m.evidence]) {
      if (used.has(key)) throw new Error("Duplicate impact event, artifact or evidence. Reconcile records before release.")
      used.add(key)
    }
    rows.push({ metric: m.metric, receipt: {
      eventId: m.event_id, source: m.evidence, artifact: new URL(a.href, ledger).href, value: m.value,
    } })
  }
  return {
    schemaVersion: 1,
    ledger,
    outcomes: measureIds.map(id => {
      const receipts = rows.filter(r => r.metric === id).map(r => r.receipt)
      const scale = ["kg", "ha"].includes(measures[id][1]) ? 1000 : 1
      const ticks = receipts.reduce((sum, r) => sum + Math.round(r.value * scale), 0)
      if (!Number.isSafeInteger(ticks)) throw new Error("Impact total exceeds safe precision")
      return { id, unit: measures[id][1], value: receipts.length ? ticks / scale : null, receipts }
    }),
  }
}

// Export one row per reviewed event so teams can group by year without summing unlike units.
export function reviewedCsv(artifacts: Artifact[]) {
  const { outcomes } = reviewedImpact(artifacts)
  const byPath = new Map(artifacts.filter(clearedClaim).map(a => [a.href, a.impact?.measurement]))
  const rows = [["observed_on", "event_id", "operator", "commons_role", "metric", "value", "unit", "source", "record"]]
  for (const { id, unit, receipts } of outcomes) {
    for (const receipt of receipts) {
      const m = byPath.get(new URL(receipt.artifact).pathname)
      if (!m || m.event_id !== receipt.eventId) throw new Error("Missing field record")
      rows.push([m.observed_on, m.event_id, m.operator, m.commons_role, id, String(m.value),
        unit, receipt.source, receipt.artifact])
    }
  }
  function quote(s: string) {
    const value = /^[\s]*[=+@-]/.test(s) ? "'" + s : s
    return '"' + value.replaceAll('"', '""') + '"'
  }
  return rows.map(row => row.map(quote).join(",")).join("\r\n") + "\r\n"
}
