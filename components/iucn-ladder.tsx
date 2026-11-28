import { IUCN_META } from "@/lib/utils"

/**
 * Where a species sits on the IUCN Red List threat scale, drawn from the
 * category its own record publishes. The seven ordered categories are the
 * Red List's, not ours: LC, NT, VU, EN, CR, EW, EX. A record marked DD (data
 * deficient) or NE (not evaluated) has no position on the scale, so it draws
 * nothing rather than guessing one.
 *
 * aria-hidden: the IucnBadge beside it prints the code and the full label.
 */
const LADDER = ["LC", "NT", "VU", "EN", "CR", "EW", "EX"] as const

export function IucnLadder({ category, className }: { category?: string; className?: string }) {
  if (!category) return null
  const index = LADDER.indexOf(category as (typeof LADDER)[number])
  if (index === -1) return null

  const meta = IUCN_META[category] ?? IUCN_META.NE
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
      data-iucn-ladder={category}
    >
      <path d={`M6 ${y}h${W - 12}`} stroke="var(--border)" strokeWidth="1.5" />
      {LADDER.map((code, i) => {
        const cx = 6 + i * gap
        const active = i === index
        const passed = i <= index
        return (
          <circle
            key={code}
            cx={cx}
            cy={y}
            r={active ? 3.4 : 2.4}
            fill={active ? meta.color : passed ? "var(--muted-foreground)" : "var(--card)"}
            stroke={active ? meta.color : passed ? "var(--muted-foreground)" : "var(--border)"}
            strokeWidth="1.2"
          />
        )
      })}
    </svg>
  )
}
