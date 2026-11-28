import { IUCN_META, normaliseIucnCategory } from "@/lib/utils"

/**
 * Where a species sits on the IUCN Red List threat scale, drawn from the
 * category its own record publishes. The seven ordered categories are the
 * Red List's, not ours: LC, NT, VU, EN, CR, EW, EX. A record marked DD (data
 * deficient) or NE (not evaluated) has no position on the scale, so it draws
 * nothing rather than guessing one.
 *
 * Only the active node is filled. Filling every node below it would read as a
 * history, and the record publishes one position, not a trend.
 *
 * The code is normalised by the same helper the badge uses, so the ladder and
 * the badge cannot disagree. aria-hidden: the badge beside it prints the code
 * and the full label.
 */
const LADDER = ["LC", "NT", "VU", "EN", "CR", "EW", "EX"] as const

export function IucnLadder({ category, className }: { category?: string; className?: string }) {
  const code = normaliseIucnCategory(category)
  if (!code) return null
  const index = LADDER.indexOf(code as (typeof LADDER)[number])
  if (index === -1) return null
  const meta = IUCN_META[code]

  const W = 96
  const H = 14
  const y = H - 3
  const gap = (W - 12) / (LADDER.length - 1)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      className={className}
      aria-hidden="true"
      focusable="false"
      data-iucn-ladder={code}
    >
      <path d={`M6 ${y}h${W - 12}`} stroke="var(--color-border)" strokeWidth="1.5" />
      {LADDER.map((entry, i) => {
        const cx = 6 + i * gap
        const active = i === index
        return (
          <circle
            key={entry}
            cx={cx}
            cy={y}
            r={active ? 3.4 : 2.2}
            fill={active ? meta.color : "var(--color-card)"}
            stroke={active ? meta.color : "var(--color-muted-foreground)"}
            strokeWidth="1.2"
          />
        )
      })}
    </svg>
  )
}
