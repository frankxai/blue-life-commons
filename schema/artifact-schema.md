# Artifact Metadata Schema

Every artifact in Blue Life Commons carries machine-readable YAML frontmatter. This schema is the **connective tissue**: it lets one contribution appear on the website, map, academy, field passport, research dashboard, impact ledger, contributor profile, and sponsor reports.

The machine-readable definition lives in [`artifact-schema.yaml`](artifact-schema.yaml). CI validates every artifact's frontmatter against it.

## Fields

| Field | Required | Type | Description |
|---|---|---|---|
| `id` | yes | string | Globally unique, kebab-case, e.g. `mission-nl-seal-observation-001` |
| `type` | yes | enum | Artifact class — see allowed values below |
| `title` | yes | string | Human-readable title; matches the document H1 |
| `region` | no | list | Region slugs, e.g. `netherlands`, `north-sea` |
| `species_group` | no | list | Guild slugs: `cetaceans`, `pinnipeds`, `turtles`, `sharks-rays`, `reefs`, `sirenians`, `marine-reptiles` |
| `species` | no | list | Species slugs, e.g. `harbor-seal` |
| `difficulty` | no | enum | `beginner` \| `intermediate` \| `advanced` |
| `audience` | no | list | e.g. `traveler`, `student`, `citizen-scientist`, `researcher`, `developer`, `educator` |
| `status` | yes | enum | `draft` \| `needs-sources` \| `needs-expert-review` \| `approved` \| `published` |
| `sources` | yes | list | Objects with `url`, optional `title`, `accessed` |
| `review` | yes | object | `science`, `ethics`, `editor` — each `pending` \| `required` \| `approved` \| `not-applicable` |
| `outputs` | yes | object | `website_path`, `github_path`, `map_layer` (bool) |
| `media` | no | object | Primary image, rich embeds, supporting assets, and registry pointers. Species pages are centrally tracked in `content/media/species-media-registry.yaml` |
| `impact` | no | object | `claim` (string), `eligible_for_hypercert` (bool) |
| `sensitivity` | no | object | Location-data sensitivity per the GBIF four-category model — `tier` (`public`\|`low`\|`medium`\|`high`\|`extreme`), `rationale`, `generalized_to` |
| `welfare` | no | object | First-class welfare state — `state` (`favourable`\|`pressured`\|`critical`\|`recovering`\|`unknown`), `dominant_stressor`, `five_domains`, `confidence` (`measured`\|`modeled`\|`expert-opinion`). See [WELFARE.md](../WELFARE.md) |
| `disturbance_budget` | no | object | Cumulative human-pressure capacity for a place/season/population — `scope`, `season`, `capacity_note`, `utilization` |
| `individual_animal` | no | bool | `true` for single-animal artifacts; triggers the strictest location/dignity rules (no precise locations, ever) |
| `last_verified` | no | string | ISO date the claims were last checked against current sources. `approved` ≠ `still true` |
| `consent` | no | object | For `local-knowledge`: who shared it, permission, attribution preference |
| `iucn` | no | object | Red List provenance — `category`, `assessment_date`, `version`, `population_trend`, `scope` (`global`\|`regional`) |
| `consensus_state` | no | enum | `settled` \| `contested` \| `emerging` — contested/emerging artifacts must represent the disagreement |
| `contributors` | yes | list | Objects with `github` handle |
| `license` | yes | string | Default `CC-BY-4.0` |

### Source object fields

Each entry in `sources` has `url` (required) plus optional `title`, `accessed`, `doi`, `tier` (`1`–`3` per [SOURCES.md](../SOURCES.md)), `license`, and `commercial_use_ok`. **A `commercial_use_ok: false` source must not underpin an artifact whose `impact.eligible_for_hypercert` is true** — you cannot build a commercial impact claim on a non-commercial source.

### Media object fields

The optional `media` object may include:

- `registry_record`: path or pointer to the central media registry.
- `render_contract`: path or pointer to the public render contract that decides approved image, source-card fallback, or placeholder behavior.
- `public_explorer_record`: path or pointer to the sanitized public explorer read model for this artifact.
- `primary`: approved public image or rich embed metadata, including `asset_id`, `path`, `source_url`, `creator`, `credit`, `license`, `rights_status`, `alt_text`, and `qa_status`.
- `embeds`: rich source cards used when direct image reuse is not available.
- `render`: the public render-contract snapshot for the species page visual slot, including `strategy`, `public_visual_kind`, `species_page_hero_image_allowed`, `candidate_thumbnail_allowed`, and `candidate_public_use`.
- `review`: media curation state mirrored from the approval queue, including `primary_status`, `curation_decision`, check counts, and whether promotion is currently allowed.
- `supporting_assets`: generated or editorial visuals with explicit `use_limitations`.
- `gallery`: curated multi-angle / life-stage educational stills for species pages. Each item needs `public_media_url`, rights fields, `qa_status`, and preferably `life_stage` + `angle`. Real photos require `qa_status: approved`; generated items use `rights_status: concept-reconstruction` (or `generated-owned`) and `concept_only: true`.
- `video_links`: external educational videos (NOAA, sanctuaries, open education). Link-out cards only unless rehost rights are explicit. Include `title`, `url`, `provider`, `topic`, and a short `rights_note`.

Species pages must also be represented in [`content/media/species-media-registry.yaml`](../content/media/species-media-registry.yaml), even when no primary image has been approved yet. Public species surfaces should follow [`content/media/species-media-render-contract.yaml`](../content/media/species-media-render-contract.yaml) or the sanitized [`content/media/species-media-public-explorer-manifest.yaml`](../content/media/species-media-public-explorer-manifest.yaml) so candidate photos remain review-only. Run `python scripts/sync_species_page_media.py --check` to check page-level media pointer drift and `python scripts/validate_species_media.py` to check coverage, approved-primary requirements, source-card fallbacks, approval queue coverage, render-contract safety, and public explorer safety.

### Scientific-integrity rules (added 2026-06-15)

- **Location sensitivity.** For vulnerable taxa, set `sensitivity.tier` and publish locations no finer than the tier allows (GBIF generalization: `extreme` → no coordinates / ≥1°; `high` → ~0.1°; `medium` → ~0.01°; `low`/`public` → as cited). Coarsen by **rounding**, never by random jitter. Check the *combination attack*: a coarse coordinate + season + a landmark in attached media must not reconstruct an exact site.
- **IUCN staleness.** A `species-page` reaching `approved`/`published` should carry `iucn.assessment_date` + `iucn.version` so a years-old assessment is not presented as current truth.
- **Claim sourcing.** Every factual sentence must trace to a source; `scripts/lint_content.py` fails CI on a science-sensitive artifact with no sources and on anthropomorphic claims presented as fact.

### Allowed `type` values

`species-page` · `region-briefing` · `field-mission` · `research-summary` · `dataset-card` · `mcp-connector` · `notebook` · `map-layer` · `partner-profile` · `translation` · `film-script` · `lesson` · `event-report` · `observation-guide` · `funding-proposal`

**Welfare, rehab & sanctuary types** (added 2026-06-16): `welfare-assessment` · `stranding-protocol` · `rehab-case-card` · `release-criteria` · `sanctuary-profile` · `husbandry-guide` · `necropsy-summary`. **Community types:** `local-knowledge` · `volunteer-program`. These carry the rules in [WELFARE.md](../WELFARE.md) and [ETHICS.md](../ETHICS.md) § Rehabilitation, sanctuary & individual animals — chiefly: artifacts about live/individual animals (`individual_animal: true`) may never carry precise locations, and the system assembles clinical evidence but never adjudicates.

## Canonical example

```yaml
id: mission-nl-seal-observation-001
type: field-mission
title: Ethical Seal Observation on the Dutch Coast
region:
  - netherlands
  - north-sea
species_group:
  - pinnipeds
species:
  - harbor-seal
  - grey-seal
difficulty: beginner
audience:
  - traveler
  - student
  - citizen-scientist
status: needs-expert-review
sources:
  - url: ""
review:
  science: pending
  ethics: required
  editor: approved
outputs:
  website_path: /missions/netherlands/seal-observation
  github_path: missions/netherlands/seal-observation.md
  map_layer: false
impact:
  claim: "Created educational field mission for ethical seal observation."
  eligible_for_hypercert: true
contributors:
  - github: username
license: CC-BY-4.0
```

## Rules

- `id` is permanent. Never reuse or rename an `id` after publication.
- Artifacts involving live-animal interaction must set `review.ethics: required` (see [ETHICS.md](../ETHICS.md)).
- An artifact may only move to `status: published` when all applicable reviews are `approved` or `not-applicable`.
- Translations reference the source artifact's `id` in an additional `translates: <id>` field.

### Field measurements

For the optional `impact.measurement` object, see the [machine schema](artifact-schema.yaml) and [field evidence guide](../docs/guides/for-ngos.md). Use one dataset card under `/research/<slug>` per event. Include a plain-language `impact.claim`, a quoted ISO `last_verified` date, a public sensitivity tier, CC-BY-4.0 and an exact tier 1 or 2 HTTPS source in `sources`. Keep consent, rights and non-overlap false until individually checked. Record the operator and the Commons role in the body as well as the metadata.

Mass and hectares accept up to three decimals. Counts are integers. Measured zero is valid. Omit a measurement for an unknown result. All three reviews must approve before inclusion. Subsequent corrections replace the same record. Event IDs, evidence URLs and canonical record paths must be unique.

Research sources may also carry an `indicator` display note (topic, amount, scope and note). It supplies dated external context only and never qualifies as a field measurement.
