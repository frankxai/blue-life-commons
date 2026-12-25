import type { Metadata } from "next"
import Link from "next/link"
import { baseOpenGraph } from "@/lib/open-graph"
import { getAllArtifacts, getCommonsStats } from "@/lib/content"
import { clearedClaim, measures, reviewedImpact } from "@/lib/impact"
import { GITHUB_REPO_URL } from "@/lib/utils"
import { Container } from "@/components/primitives"
import { Worksheet } from "./worksheet"
import "./ledger.css"

export const metadata: Metadata = {
  title: "Ocean impact ledger",
  description: "Inspect sourced ocean estimates and reviewed field records. Prepare an NGO measurement for review on your device.",
  alternates: { canonical: "/impact" },
  openGraph: { ...baseOpenGraph, url: "/impact" },
}

export default function ImpactPage() {
  const all = getAllArtifacts()
  const stats = getCommonsStats()
  const summary = reviewedImpact(all)
  const receipts = summary.outcomes.flatMap(row => row.receipts)
  const registered = all.filter(a => a.impact?.claim)
  const claims = registered.filter(clearedClaim)
  const research = all.find(a => a.id === "ocean-measures")
  const [coverage, ...references] = research?.sources ?? []
  const chart = coverage?.indicator
  const pct = Number(chart?.amount.replace("%", ""))
  const review = research?.status?.replaceAll("-", " ")

  return (
    <div className="ocean-ledger">
      <header className="ocean-banner">
        <Container className="ocean-split">
          <div>
            <p className="folio">Blue Life Commons / Impact ledger</p>
            <h1>What changed in the water?</h1>
            <p className="intro">How much plastic did a crew weigh? How many corals survived a year? Trace each result to the team that measured it.</p>
            <nav aria-label="Impact ledger sections">
              <a className="primary" href="#field">Explore the ledger <span aria-hidden>↓</span></a>
              <a href="#context">Ocean data</a>
              <a href="#record">For field teams</a>
            </nav>
          </div>
          {chart && Number.isFinite(pct) && pct >= 0 && pct <= 100 && (
            <figure>
              <div className="ocean-gauge">
                <svg aria-hidden="true" width="220" height="220" viewBox="0 0 220 220" fill="none">
                  <circle cx="110" cy="110" r="103" stroke="currentColor" opacity=".48" pathLength="100" strokeDasharray=".12 .88" strokeWidth="6"/>
                  <circle cx="110" cy="110" r="89" stroke="currentColor" opacity=".16" strokeWidth="12"/>
                  <circle cx="110" cy="110" r="89" stroke="currentColor" pathLength="100" strokeDasharray={pct + " 100"} strokeWidth="12" transform="rotate(-90 110 110)" />
                </svg>
                <span>{chart.amount}</span>
              </div>
              <figcaption>
                <p className="folio">Global reference</p>
                <h2>Ocean area protected or conserved</h2>
                <p>{chart.scope}</p>
                <a href={coverage.url}>{coverage.title}</a>
                <p>Source note · {review}</p>
              </figcaption>
            </figure>
          )}
        </Container>
      </header>

      <Container>
        <section id="field" className="chapter">
          <div className="ocean-split">
            <div>
              <p className="folio">01 / Blue Life Commons</p>
              <h2>Field measurements</h2>
              <p>{receipts.length ? "Each total links to the teams and evidence behind it." : "We’re waiting for the first verified field report. We leave each total open until a team submits evidence and reviewers confirm it."}</p>
              <p>Field teams retain credit for their work. Each record explains Blue Life’s role. Surveys and risk reduction actions cannot tell us how many animals survived.</p>
              <p><a href="/impact/summary.json">Reviewed totals (JSON)</a>{" · "}
                <a href="/impact/records.csv" download>Event records (CSV)</a></p>
              {receipts.length === 0 && <p className="export-note">The CSV has column headings only until a report clears review.</p>}
            </div>
            <div className="counts">
              {summary.outcomes.map(row => (
                <details key={row.id}>
                  <summary>
                    <span>{measures[row.id][0]}{row.value === null && ["kg", "ha"].includes(row.unit) ? " (" + row.unit + ")" : ""}</span>
                    <strong>{row.value === null ? "No data" : row.value.toLocaleString("en-US") + " " + row.unit}</strong>
                  </summary>
                  <p>{measures[row.id][2]}</p>
                  {row.receipts.map(r => {
                    const m = all.find(a => a.href === new URL(r.artifact).pathname)?.impact?.measurement
                    return <p key={r.eventId}>
                      <Link href={new URL(r.artifact).pathname}>{m?.operator} · {m?.observed_on}</Link>
                      {" · "}<a href={r.source}>{r.value} {row.unit} · evidence</a><br />
                      Blue Life’s role · {m?.commons_role}
                    </p>
                  })}
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="context" className="chapter">
          <p className="folio">02 / Independent sources · {review}</p>
          <h2>Ocean measurements in context</h2>
          <p className="intro">These dated estimates and reports belong to their sources. None enters the field totals above. <Link href="/research/ocean-measures">Read the research notes</Link>.</p>
          {chart && <p>{chart.note} <a href={coverage.url}>{coverage.title}</a></p>}
          <div className="reference-list">
            {references.map(({ indicator, title, url }) => indicator && (
              <article key={url}>
                <div><h3>{indicator.topic}</h3><span>{indicator.scope}</span></div>
                <strong>{indicator.amount}</strong>
                <div><p>{indicator.note}</p><a href={url}>{title}</a></div>
              </article>
            ))}
          </div>
          <p>For sightings and sampling effort, <Link href="/guardian">explore Guardian records</Link>.</p>
        </section>

        <section id="record" className="chapter ocean-split">
          <div>
            <p className="folio">03 / For field teams</p>
            <h2>Prepare a field record</h2>
            <p>Start with a weigh ticket, a reef follow-up or a survey report. Use the same event ID across every organization involved.</p>
            <p>The draft stays on your device. Download it before leaving this page. Use only a public organization name and a public source. Leave out personal details, exact locations, tracking data and private links.</p>
            <p>Have your team verify consent, reuse rights and possible overlaps. A steward can then request a dataset card on GitHub with a public summary. Keep the raw notes private.</p>
            <a href={GITHUB_REPO_URL + "/issues/new?template=artifact-request.yml"}>Open the public contribution form</a>
          </div>
          <Worksheet summary={summary} />
        </section>

        <section className="chapter">
          <p className="folio">04 / Library activity</p>
          <h2>What has been reviewed?</h2>
          <p>{stats.total} library records cite {stats.sources} distinct sources. Of {registered.length} registered claims, {claims.length} have cleared the ledger checks.</p>
          {claims.map(a => <p key={a.id}><Link href={a.href}>{a.title}</Link> · {a.impact?.claim}</p>)}
          <Link href="/governance">Read the review policy</Link>
        </section>
      </Container>
    </div>
  )
}
