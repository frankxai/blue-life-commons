"use client"

import { useEffect, useState } from "react"
import { acceptsValue, measures, measureIds, publicLink, type Measure, type Summary } from "@/lib/impact"
import { registerImpactTools } from "@/lib/impact-webmcp"

export function Worksheet({ summary }: { summary: Summary }) {
  const [metric, setMetric] = useState<Measure>("shoreline_plastic_kg")
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const [message, setMessage] = useState("")
  useEffect(() => registerImpactTools(window as unknown as Parameters<typeof registerImpactTools>[0], summary), [summary])
  const [, unit, note] = measures[metric]

  function save(form: HTMLFormElement) {
    const data = new FormData(form)
    const field = (key: string) => String(data.get(key) ?? "").trim()
    const value = Number(field("amount"))
    const evidence = field("evidence")
    const observed = field("observed")
    const error = (key: string, text: string) => {
      setMessage(text)
      form.querySelector<HTMLElement>('[name="' + key + '"]')?.focus()
    }
    if (!/^[a-z0-9][a-z0-9_-]{0,95}$/.test(field("event")))
      return error("event", "Use a public event ID starting with a lowercase letter or digit. Only lowercase letters, digits, hyphens and underscores are allowed.")
    if (!field("operator")) return error("operator", "Enter the field organization’s public name.")
    if (!observed || observed > new Date().toISOString().slice(0, 10))
      return error("observed", "Enter the date of a completed measurement.")
    if (!field("amount") || !acceptsValue(metric, value)) return error("amount",
      unit === "ha" || unit === "kg" ? "Use zero or a positive number with up to three decimals." : "Use zero or a positive whole number.")
    if (!publicLink(evidence)) return error("evidence", "Use a public HTTPS report link without a query, fragment or login.")
    if (!field("method")) return error("method", "Describe the measurement method and follow-up evidence.")
    if (!field("role")) return error("role", "Describe exactly what Blue Life contributed, or enter “none”.")
    const draft = {
      type: "dataset-card", status: "draft",
      review: { science: "required", ethics: "required", editor: "pending" },
      sources: [{ url: evidence }],
      impact: { eligible_for_hypercert: false, measurement: {
        event_id: field("event"), metric, unit, value, observed_on: observed, evidence,
        operator: field("operator"), commons_role: field("role"), method: field("method"),
        consent: false, rights: false, non_overlapping: false,
      } },
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "field-" + field("event") + ".json"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage("Draft prepared on this device. Nothing was sent. Share it privately with your project reviewer.")
  }

  if (!ready) return <p>Enable JavaScript for the local worksheet, or use the public contribution form to request a dataset card.</p>

  return (
    <form className="worksheet" onChange={() => setMessage("")}
      onSubmit={event => { event.preventDefault(); save(event.currentTarget) }} autoComplete="off" noValidate>
      <label className="wide">What did the team measure?
        <select name="metric" value={metric} onChange={event => setMetric(event.target.value as Measure)}>
          {measureIds.map(id => <option value={id} key={id}>{measures[id][0]} ({measures[id][1]})</option>)}
        </select>
      </label>
      <p className="wide" aria-live="polite">{note}</p>
      <label>Event ID<input name="event" maxLength={96} required autoComplete="off" spellCheck={false} placeholder="cleanup-2026-01…" /></label>
      <label>Field organization<input name="operator" required maxLength={120} autoComplete="off" /></label>
      <label>Observation date<input name="observed" required type="date" autoComplete="off" /></label>
      <label>Measured amount ({unit})<input key={metric} name="amount" required type="number" step={unit === "kg" || unit === "ha" ? "0.001" : "1"} inputMode="decimal" autoComplete="off" /></label>
      <label className="wide">Public evidence link<input type="url" required name="evidence" maxLength={2048} autoComplete="off" spellCheck={false} placeholder="https://example.org/report…" /></label>
      <label className="wide">Method and follow-up<textarea required name="method" maxLength={1200} rows={3} autoComplete="off" /></label>
      <label className="wide">Blue Life’s contribution<input name="role" required maxLength={240} autoComplete="off" placeholder="Prepared the field report…" /></label>
      <div className="wide">
        <button type="submit" className="save">Download draft JSON</button>
        <p role="status" className="notice">{message}</p>
      </div>
    </form>
  )
}
