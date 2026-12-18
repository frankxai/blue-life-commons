# SB 253 Scope 3 provenance: PRD

Authored by: OpenCode (DeepSeek V4.1 Flash), 29 November 2026, revision 1.
Repo: `frankxai/blue-life-commons`. Branch: `agent/opencode/sb253-prd`.
Purpose: decide whether this commons should have a commercial edge aimed at a legal
reporting obligation, and if so, exactly how narrow that edge must be.

Tags used: `[MEASURED date]` read or run that day, `[PROPOSED]` a recommendation, not
ruled, `[OPEN]` unknown or awaiting Frank.

---

## 1. The job, in the buyer's words

> I have supplier emissions numbers arriving in eleven different spreadsheets and I
> have to be able to defend every one of them to an assurance provider. I cannot tell
> which numbers came from a real document and which came from a supplier guessing.

The buyer is not asking for a carbon accounting platform. They are asking to be able
to prove where a number came from.

## 2. Who the buyer is, and who it is not

California SB 253 applies to US entities with over $1B total annual revenue doing
business in California. SB 261 applies to entities over $500M. Both facts are from
CARB's own page, read 29 November 2026:
https://ww2.arb.ca.gov/our-work/programs/corporate-ghg-reporting/corporate-disclosure-climate-data

That shapes three possible buyers, and only one of them is reachable by one person:

| Buyer | Real? | Reachable solo? |
|---|---|---|
| The reporting entity over $1B | yes | no. They buy Workiva, Watershed or Persefoni, or a Big Four engagement |
| A mid-market company receiving supplier data requests from its own customers | yes | maybe. Smaller budget, contract-driven rather than statute-driven |
| **A boutique sustainability consultancy, 2 to 20 people, serving 3 to 10 reporter clients** | yes | **yes. This is the buyer** |

The consultancy is the wedge for one reason: they already carry the obligation to
defend the numbers, they have no platform budget, and they are the party who will
actually run a tool on their own machine because their client's auditor asked a hard
question. They buy a defensible output, not a dashboard.

`[OPEN]` Which specific consultancies, in which states, and whether they currently
use a spreadsheet plus a folder of PDFs. Ten conversations would answer this and
nothing in this document substitutes for them.

## 3. Why now

- Scope 1 and 2 reports were due **10 November 2026**, nineteen days before this
  document `[MEASURED 2026-11-29, CARB page above]`. The first filing cycle is over.
  This is now an annual, recurring obligation, which is a better market than a
  one-off scramble.
- The implementing regulation for 2027 and beyond was still in rulemaking as of the
  July 2026 workshop `[MEASURED 2026-11-29, CARB page above]`. The tooling market is
  unformed while the requirement is real.
- Scope 3 is the expensive part. `[OPEN]` the exact Scope 3 filing deadline, and
  `[OPEN]` the assurance standard and level that applies to Scope 3 in which year.
  Do not state either until CARB's text is read directly. The statute required
  assurance to phase in; the specific level per year is not established here.
- The SEC climate rule is dead, withdrawn from defence in March 2025
  `[MEASURED 2026-11-29, sec.gov press release 2025-58]`. There is no US federal
  mandate to build against. California is the market.
- CSRD shrank under Omnibus I (agreed 9 December 2025) and simplified ESRS delegated
  acts (adopted 3 July 2026), concentrating scope on large undertakings. Europe is a
  weaker first target than California for a small vendor.

## 4. What already exists in this repository that makes this possible

This is the reason the PRD exists at all. Blue Life Commons is not a blank page. It
already holds the exact discipline that an assurance trail requires:

| Existing property | Where | Why it matters here |
|---|---|---|
| "Nothing ships without a source" | `README.md`, `SOURCES.md`, `AGENTS.md` | the product is provenance; the house rule is already provenance |
| Machine-readable metadata schema on every artifact | `schema/artifact-schema.md` | supplier submissions can reuse the same contract shape |
| Claim status "you cannot declare, only earn" | repo history, commit `48e5afb` on `agent/claude/claim-provenance-graph` | a review state that the submitter cannot self-assign is the whole assurance argument |
| "Grounded or silent" serving contract | `README.md`, marine-mcp | a tool that refuses to answer without a source is the behaviour auditors want |
| Ethics review as a gate, recorded in metadata | `ETHICS.md` | proof that this repo already runs review gates and records them |

And one constraint, from `STRATEGY.md`, which bounds the whole design: the commons is
CC-BY and the business "never sells access to the knowledge itself. Knowledge flows
down; money never flows up into gating the knowledge."

So the commercial edge cannot be the corpus. It has to be the pipeline that proves a
submission is what it claims to be.

## 5. The smallest sellable artifact

`[PROPOSED]` A local provenance harness for supplier emissions submissions, sold as a
paid package, not a hosted service.

What it does, in one pass:

1. Takes a supplier submission (CSV row plus the document it came from).
2. Hashes the source document and records the hash, the submission timestamp, the
   submitter identity and the methodology field against that number.
3. Emits an assurance pack: one JSON file plus a human-readable table, where every
   number cites the hash of the document that produced it.
4. Refuses any number that has no source document behind it, with a non-zero exit.
5. Exports everything, and deletes everything, on the buyer's own command.

Why this shape and not the alternatives:

| Option | Verdict |
|---|---|
| A hosted SaaS dashboard | rejected. Contradicts the doctrine that the buyer's machine is the runtime, and creates support load one person cannot carry |
| A priced report per client | rejected as the primary artifact. It is a service, it does not recur, and it does not scale |
| A template plus a checklist | too thin to charge for, and it is what a consultancy already has |
| **A local harness with a schema, a CLI and an MCP tool** | **kept. It is runnable, it is verifiable by re-hashing, and it needs no hosting** |

The buyer's own agent can drive it, which matches the estate's install-first doctrine
and means zero marginal cost per sale.

## 6. Acceptance criteria

Each is checkable by a command or a page assertion. None is satisfied by prose.

1. **A stranger can buy without contacting anyone.** Checkout returns
   `{"ok":true,"url":...}` for an anonymous request. Today the only comparable door in
   the estate returns `503 checkout_unconfigured` `[MEASURED 2026-11-29]`, so this
   criterion exists precisely because the estate has repeatedly failed it.
2. **Every emitted number carries a source.** Given a submission with no attached
   document, the tool exits non-zero and the assurance pack contains zero rows for
   that number. Verified by a test that asserts the exit code and the row count.
3. **A number can be re-verified from the pack alone.** Re-hashing the cited document
   reproduces the recorded hash. Verified by a test that mutates one byte of the
   source and asserts the pack now fails verification.
4. **Export and delete both work.** A test asserts a full export, then a delete, then a
   query that returns zero rows.
5. **The commons stays free.** A CI check asserts that no file under `content/` gains a
   restrictive licence header, so the commercial layer cannot quietly absorb the
   corpus.
6. **A claimed status cannot be typed in by the submitter.** A submission that sets
   `review.status: verified` in its own metadata is rejected unless a reviewer record
   with its own identity and timestamp accompanies it.

## 7. Price hypothesis

`[PROPOSED]` A band of EUR 2,500 to 7,500 per consultancy per year, plus a one-off
setup of EUR 500 to 1,500. `[OPEN]` This is a guess. The estate's own rule is that a
price becomes a decision only when a waitlist states one, and this product has no
waitlist and no stated price from any buyer. Treat the band as the thing to test, not
as a fact, and do not publish it on a page as though it were settled.

## 8. What this must never become

- A generic ESG platform. The moment it reports Scope 1 and 2 for the buyer it is
  competing with Workiva on their ground.
- A carbon offset marketplace. Different business, different liability, no.
- An ocean cleanup or conservation NGO. This repository has an ethics policy for a
  reason; the commercial layer does not become a fundraising arm.
- An MRV competitor to Sylvera, CTrees or Chloris. They sell data subscriptions and
  would be the supplier, not the competitor.
- A paywall on ocean knowledge. `STRATEGY.md` forbids it and it would destroy the one
  asset that cannot be rebuilt.
- A tool that asserts an emissions figure is correct. It asserts provenance only.

## 9. Risks

1. **Liability for numbers.** If a buyer's assurance provider relies on the pack and
   the pack was wrong, the exposure is real. Mitigation: the product states provenance
   and never correctness, carries a disclaimer, and refuses unsourced numbers rather
   than filling gaps. `[OPEN]` whether a Dutch eenmanszaak selling to US consultancies
   needs contractual language or insurance before a first sale. Get this answered
   before money changes hands.
2. **The regulation moves.** The 2027 rulemaking could narrow, delay or void parts of
   SB 253. Mitigation: build the harness against a general provenance contract, not
   against SB 253 field names, so a change in the statute does not require a rewrite.
3. **`[OPEN]` litigation status.** Whether SB 253 is subject to an active legal
   challenge that could suspend it was not established here. Verify before any sales
   conversation.
4. **Brand risk.** An ocean commons selling compliance software can read as mission
   drift to the researchers and NGOs it depends on. Mitigation: the commercial layer
   lives in Starlight Marine Intelligence Systems per `STRATEGY.md`, is named as
   separate, and the commons is never the sales surface.
5. **One person cannot support it.** Mitigation: local tool, no hosting, no account,
   documented failure modes, refund on request.

## 10. Stop condition

Halt if, after ten conversations with boutique sustainability consultancies, none of
them will name a price they would pay for a defensible supplier provenance pack, or if
fewer than three of the ten currently keep supplier documents at all. Either result
means the pain is real but not funded, or the work is already being done by hand in a
way nobody will pay to replace.

## 11. Open questions for Frank

1. Does the commercial layer ship under Starlight Marine Intelligence Systems, or as a
   separate product name entirely? `STRATEGY.md` implies the former.
2. Is a US-facing commercial product acceptable from the Dutch entity, or does this
   need a US contracting party first?
3. Does this rank above or below finishing the EUR 149 to 199 playbook rung and
   opening the existing $67 checkout? `[PROPOSED]` it ranks below both, because
   neither of those needs a new buyer.

## 12. Sources read on 29 November 2026

- CARB corporate disclosure page (SB 253 and SB 261 scope, and the 10 November 2026
  Scope 1 and 2 deadline):
  https://ww2.arb.ca.gov/our-work/programs/corporate-ghg-reporting/corporate-disclosure-climate-data
- SEC press release 2025-58 (climate rule defence ended):
  https://www.sec.gov/newsroom/press-releases/2025-58
- European Commission corporate sustainability reporting page (Omnibus I agreement
  9 December 2025, simplified ESRS delegated acts 3 July 2026):
  https://finance.ec.europa.eu/capital-markets-union-and-financial-markets/company-reporting-and-auditing/company-reporting/corporate-sustainability-reporting_en
- Climate TRACE data access (free API, November 2026 release):
  https://climatetrace.org/data
- This repository: `README.md`, `STRATEGY.md`, `ETHICS.md`, `SOURCES.md`, `AGENTS.md`,
  `schema/artifact-schema.md`.
- Live probe of `https://bluelifecommons.org` returning 200 in 186 ms with no pricing,
  waitlist, subscribe or checkout string in the response body `[MEASURED 2026-11-29]`.
