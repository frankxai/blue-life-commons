# Wave 1: bluelifecommons.org artifact cards

Author: OpenCode (DeepSeek V4.1 Flash), 2026-11-28
Branch: `agent/opencode/iucn-ladder` from `origin/main` (`d73eb5e`)
Surface: homepage, the "Recently sourced intelligence" cards, via the shared ArtifactCard
Status: preview only. Production promotion, domains and publishing stay human-gated.

## What changed

A species card printed its IUCN status as a coloured badge (`EN Endangered`). Each card with an
IUCN category now also draws its position on the Red List scale: seven ordered nodes, LC through
EX, filled up to the record's own category and marked in that category's existing colour.

The scale is the Red List's, not ours: `LC, NT, VU, EN, CR, EW, EX`. A record marked `DD` (data
deficient) or `NE` (not evaluated) has no position, so it draws nothing rather than guessing one. The
ladder is `aria-hidden`; the badge still prints the code and the full label, so no claim is added or
softened.

The card footer was restructured so the ladder sits on its own line above the source row; the count
of sources and the region/guild labels are unchanged.

| | before | after |
|---|---|---|
| homepage word count | 960 | 960 |
| `<svg>` elements | 8 | 12 |
| visual elements | 14 | 18 |
| words per visual | 69 | 53 |
| ladders drawn | 0 | 8 |

## Evidence

- `before/` production and `after/` the identical local build at 1440, 768 and 390.
- `after/cards-desktop.png` is the featured section at 2x.
- Counts from served HTML with tags stripped.
- No horizontal overflow at any captured width (scrollWidth equals viewport at 375, 768, 1440).

## Gates

- `tsc --noEmit` -> exit 0
- `node --test` over public-transparency, utils, review-gates, media-storage and verify-public-links
  -> 26 tests, 26 pass, 0 fail
- `next build` not run locally: machine PP hold. The Vercel build is the build.

## Tooling note

`playwright` disappeared from `starlight-design-intelligence/node_modules` mid-session, so the
capture scripts now run on `playwright-core` installed in `scratch/pw` against the existing
`ms-playwright/chromium-1234` binary. No repository dependency changed.
