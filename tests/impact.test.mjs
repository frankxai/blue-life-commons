import test from "node:test"
import assert from "node:assert/strict"
import { reviewedCsv, reviewedImpact, measureIds, measures, clearedClaim } from "../lib/impact.ts"
import { registerImpactTools } from "../lib/impact-webmcp.ts"

function fixture(event = "test-a", metric = "ocean_plastic_kg", value = 0.1) {
  const evidence = "https://example.org/" + event
  return {
    type: "dataset-card", status: "approved", href: "/research/" + event,
    review: { science: "approved", editor: "approved", ethics: "approved" },
    sensitivity: { tier: "public" }, last_verified: "2025-03-03", license: "CC-BY-4.0",
    sources: [{ url: evidence, tier: 2 }],
    impact: { claim: "Test fixture", measurement: {
      event_id: event, operator: "Test organization", commons_role: "Documented",
      metric, value, unit: measures[metric][1], method: "Fixture", observed_on: "2025-03-01",
      evidence, consent: true, rights: true, non_overlapping: true,
    } },
  }
}

test("unobserved, observed zero and documented quantities stay distinct", () => {
  const records = [fixture(), fixture("test-b", "ocean_plastic_kg", .2),
    fixture("test-c", "coral_survivors_12m", 0), fixture("test-d", "shoreline_plastic_kg", 21)]
  const { outcomes } = reviewedImpact(records)
  assert.equal(outcomes.length, 7)
  assert.deepEqual(outcomes.map(x => x.value), [.3, 21, null, 0, null, null, null])
  assert.equal(outcomes[3].receipts.length, 1)
  assert.deepEqual(Object.keys(outcomes[0].receipts[0]).sort(), ["artifact", "eventId", "source", "value"])
  assert.equal(outcomes[0].receipts[0].artifact, "https://bluelifecommons.org/research/test-a")
  assert.equal(outcomes[0].receipts[0].source, records[0].sources[0].url)
})

test("all seven metrics preserve units and reject invalid precision", () => {
  for (const id of measureIds) {
    const good = fixture("example", id, 1)
    assert.equal(clearedClaim(good), true)
    for (const value of [-1, null, "2", 1.0001, NaN, Infinity]) {
      assert.equal(clearedClaim(fixture("example", id, value)), false)
    }
    good.impact.measurement.unit = "tonnes"
    assert.equal(clearedClaim(good), false)
  }
  assert.equal(clearedClaim(fixture("example", "fish_surveys", 1.5)), false)
})

test("drafts, incomplete reviews, sensitive and untraceable measurements stay out", () => {
  for (const patch of [
    { status: "needs-expert-review" }, { status: "draft" }, { sensitivity: { tier: "high" } },
    { last_verified: "2025-02-28" }, { license: "" }, { type: "research-summary" },
    { href: "//example.org/leak" }, { sources: [] }, { review: {} },
    ...["editor", "science", "ethics"].map(k => ({ review: { ...fixture().review, [k]: "pending" } })),
  ]) {
    const a = { ...fixture(), ...patch }
    assert.equal(clearedClaim(a), false)
    assert.deepEqual(reviewedImpact([a]), reviewedImpact([]))
  }
  for (const patch of [
    { consent: false }, { rights: false }, { non_overlapping: false }, { method: "" },
    { operator: "" }, { commons_role: "" }, { metric: "whales_saved" }, { observed_on: "2025-02-30" },
    { evidence: "https://example.org/other" }, { event_id: "bad event" },
  ]) {
    const a = fixture()
    Object.assign(a.impact.measurement, patch)
    assert.equal(clearedClaim(a), false)
    assert.deepEqual(reviewedImpact([a]), reviewedImpact([]))
  }
})

test("conflicting IDs, URLs and evidence block a build", () => {
  for (const field of ["event_id", "href", "evidence"]) {
    const a = fixture(), b = fixture("test-b", "river_plastic_kg", 1)
    if (field === "href") b.href = a.href
    else b.impact.measurement[field] = a.impact.measurement[field]
    if (field === "evidence") b.sources = a.sources
    assert.throws(() => reviewedImpact([a, b]), /Duplicate/)
  }
})

test("WebMCP exposes the same review scope, rejects arguments and unregisters", async () => {
  const report = reviewedImpact([fixture()])
  for (const api of ["draft", "document", "navigator"]) {
    let descriptor, signal
    const host = { registerTool(tool, options) { descriptor = tool; signal = options.signal } }
    const surface = api === "draft" ? { toolManager: host } : { [api]: { modelContext: host } }
    const cleanup = registerImpactTools(surface, report)
    assert.equal(descriptor.name, "get_reviewed_impact")
    await assert.rejects(() => descriptor.execute({ includePrivate: true }), /empty object/)
    const result = await descriptor.execute({})
    assert.deepEqual(api === "draft" ? result : JSON.parse(result.content[0].text), report)
    cleanup()
    assert.equal(signal.aborted, true)
  }
  registerImpactTools({}, report)()
})

test("CSV attributes reviewed events by date and keeps spreadsheet text inert", () => {
  const good = fixture("record-1", "fish_surveys", 0)
  good.impact.measurement.operator = 'Ocean, "Field"'
  good.impact.measurement.commons_role = "=test"
  const pending = { ...fixture(), status: "draft" }
  const csv = reviewedCsv([good, pending])
  assert.equal(reviewedCsv([pending]).trim().split("\r\n").length, 1)
  assert.equal(csv.trim().split("\r\n").length, 2)
  assert.ok(csv.includes('"2025-03-01","record-1","Ocean, ""Field"""'))
  assert.ok(csv.includes(`"'=test","fish_surveys","0","surveys"`))
  assert.ok(!csv.includes("test-a"))
})
