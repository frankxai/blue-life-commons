# Operating the field ledger

## First use

A conservation team should be able to prepare one funder-ready record from its existing field sheet, retain ownership of the evidence and correct it later. Start with one shoreline cleanup. The next pilot should test a follow-up dependent metric such as a twelve-month coral cohort. The [team guide](guides/for-ngos.md) defines the evidence and acceptance test.

These are proposed responsibilities. No partner agreement, automatic ingestion or funding commitment is implied.

| Responsibility | With the organization’s agreement | Boundary |
| --- | --- | --- |
| Field operator | Select the metric, retain original evidence, approve the redacted version and credit | Can decline or withdraw a report |
| Starlight Intelligence | Configure an optional mapping from the existing spreadsheet to the draft, flag missing evidence and prepare a comparison for the reviewer | No automatic acceptance or transfer of field credit |
| Blue Life steward | Compare with existing reports, maintain the dataset card, link corrections in GitHub and publish reviewed receipts | Separate outside estimates from documented events |
| Marine MCP and WebMCP | Let an analyst retrieve the reviewed summary, then cite the field operator, date and source from the record | Read-only. No individual animal coordinates, drafts or impact projections |
| Educators and media teams | Turn approved records into accessible lessons, translations and reports with permission | Return copies to the operator. Track reuse separately from ecological change |
| Sponsor | Pay for field staff, verification or maintenance against a budget the NGO approves | Record funds and reporting time separately. No purchase of review decisions or exclusive claims |

Use the same pattern for another public cause only after defining its own unit, evidence, steward and withdrawal procedure. Keep its outcomes outside the marine totals. Fund optional training, integration and maintenance separately while the public records, worksheet and export stay open.

## Release and maintenance

- The website is the sole publisher. One static JSON route feeds the read-only Marine MCP tool. The page registers an equivalent WebMCP tool only while mounted in a supporting browser. The public JSON document works independently of browser support.
- The eight outside references are a dated reading list, maintained in [ocean-measures.md](../content/research/ocean-measures.md). Each source carries its scope, note and display value. Check Protected Planet monthly, NOAA and FAO on assessment release, and other estimates on a new comparable study. Preserve previous editions in Git. Never extrapolate a running counter.
- Review a pilot after the first event and at day 30. Track minutes saved per accepted report, time to correction, independent reproduction, declined claims and repeat use. Keep the field results separate. Commission another integration only when it reduces work for the field team.
- The JSON resource has exactly seven unit-specific rows. Empty receipts mean null. An observed zero has a receipt. A failed fetch is unavailable. Each row points to public records and evidence. Use the record for operator, date, method and scope. No group total can be attributed exclusively to Blue Life.
- Each dataset card uses a unique canonical research URL and stable source URL. Use a separate public evidence page for each event. Reconcile duplicate IDs, sources and records before publishing. The steward still checks overlap across distinct documents and revisions. Use consistent mass conventions before approving load comparisons.
- Run `npm test`, `python scripts/validate_artifacts.py`, `python scripts/lint_content.py`, `python scripts/build_catalog.py --check` and both supported builds when the Cloudflare migration branch lands. Confirm the summary and ledger agree after release. Test a withdrawal in preview before accepting the first event.

## Questions the tools should answer

- Which shoreline recoveries have a public weight and source?
- Are there twelve-month coral follow-ups with a measured zero?
- Which activities are counts of surveys or risk reduction actions?

The [connector record](../content/connectors/reviewed-impact.md) tracks availability. A failure to load evidence should stop the answer.
