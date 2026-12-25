# Field records for conservation teams

Begin with one event your team already documents. A weigh ticket from a shoreline cleanup is a good first test. The organization that did the work keeps the credit. Blue Life records its own contribution separately, even when that contribution was only preparing a report.

## From a field sheet to a public result

1. **The field lead selects one measure.** Start at [the worksheet](https://bluelifecommons.org/impact#record). Use one stable public event ID across every team and funder. Enter an organization name, measurement date, amount and unit, method, public report and Blue Life’s role. Download a JSON draft to your device. A steward can also prepare this with you from your existing spreadsheet.
2. **The organization decides what may be shared.** Review the public report and every attachment. Remove identifying details, sensitive sites, precise tracks, private links and photo location metadata before any public submission. A public GitHub issue is permanent enough to treat as publication. Keep the unredacted material in your own system.
3. **A steward prepares a dataset card.** Use the [artifact request](https://github.com/frankxai/blue-life-commons/issues/new?template=artifact-request.yml) with the approved public summary. Reconcile any earlier reports of the same event. Keep the operator, method, dates, contributors and correction history visible in the card. The draft is a starting point. Only the steward adds independent review decisions to a pull request.
4. **Reviewers check the result.** Confirm the evidence, rights, permission, method, geographic sensitivity and possible double counting. Require science, ethics and editorial approvals. The reviewer can return the record to the team or withhold it. A missing follow-up stays unmeasured. An observed zero, including zero survivors, belongs in the record.
5. **The team reuses the result.** Check [the ledger](https://bluelifecommons.org/impact), its linked source and the [JSON summary](https://bluelifecommons.org/impact/summary.json). For a yearly report, filter the [event CSV](https://bluelifecommons.org/impact/records.csv) by date, organization, metric and unit before totaling any rows. Cite the operator and source in your report. Correct the existing record by pull request using the same event ID. A disputed record returns to review and drops out of totals on the next release.

## What qualifies

| Field question | Evidence to bring | What the number can support |
| --- | --- | --- |
| Where did the plastic come from? | Event log, location class, scale ticket, tare, consistent moisture basis, sorted plastic weight and destination receipt | One plastic-only mass in kg for ocean, shoreline **or** river. Reject mixed loads without a measured plastic fraction. Never add regional and project reports for the same load. |
| Did the coral cohort survive? | Original cohort size and date, twelve-month follow-up with counts alive, dead and missing, stable cohort ID | Living colonies in that cohort at that visit. Report the denominator and missing observations in the card. No survival percentage without those details. |
| Was a whale risk reduced? | Dated operator record of an implemented routing or operational change, risk and follow-up method | One documented action. Require separate outcome research to attribute avoided deaths. |
| Are fish recovering? | Repeated effort-standardized surveys, comparable timing, species, sampled area, uncertainty and biomass or density | Survey count only. Assess trends within the site series before making a recovery claim. |
| Has a habitat recovered? | Habitat type, verified baseline, restoration boundary held by the steward, agreed ecological threshold, dated repeat survey and overlap check | Unique hectares meeting the threshold. A designation, planting day or budget alone adds no area. |

Keep a second visit to the same restored area as a follow-up on the original card. Compare condition over time without counting the area again. Exclude known overlaps entirely until the steward can isolate the new area.

## A practical pilot

A proposed first month starts with one conservation team and a closed event. The team times its usual reporting process and the assisted version. A separate reviewer tries to reconstruct the figure from the public record. The pilot succeeds when the team accepts the attribution, a second reader reproduces the figure, and the team can reuse or correct it without our help. Stop when privacy, staff time or data quality gets worse.

No membership, donation or paid integration is required. [Independent organization profiles](https://bluelifecommons.org/partners) do not imply a relationship. [Contribution rules](../../CONTRIBUTING.md) and [wildlife ethics](../../ETHICS.md) apply throughout.
