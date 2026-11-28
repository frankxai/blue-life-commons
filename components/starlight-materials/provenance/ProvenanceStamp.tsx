/**
 * Vendored from @starlight/materials at merge commit 05e3627,
 * packages/materials/src/provenance/ProvenanceStamp.tsx. See ./age.ts for why
 * this is vendored rather than imported. Do not edit here.
 */
import { provenanceAge } from './age'

export interface ProvenanceStampProps {
  asOf: string
  staleAfterDays?: number
  subject?: string
  className?: string
}

export function ProvenanceStamp({
  asOf,
  staleAfterDays = 90,
  subject,
  className,
}: ProvenanceStampProps) {
  const age = provenanceAge(asOf, new Date(), staleAfterDays)
  const stale = age.tone === 'stale'

  return (
    <span
      className={className}
      data-provenance={age.tone}
      data-provenance-days={age.days ?? ''}
      title={age.reason ? `Provenance: ${age.reason}` : `Provenance: ${age.days} days old`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '1px 7px',
        borderRadius: 999,
        border: `1px solid ${stale ? 'rgba(251,246,235,.18)' : 'rgba(45,212,191,.35)'}`,
        background: stale ? 'transparent' : 'rgba(45,212,191,.10)',
        fontFamily: 'ui-monospace, "Cascadia Code", Consolas, monospace',
        fontSize: '10px',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        opacity: stale ? 0.7 : 1,
        whiteSpace: 'nowrap',
      }}
    >
      <span aria-hidden="true" style={{ fontSize: '7px' }}>{stale ? '○' : '●'}</span>
      {subject ? <span>{subject}</span> : null}
      <span>{asOf.slice(0, 10)}</span>
      <span>{age.days === null ? 'age unknown' : `${age.days}d`}</span>
    </span>
  )
}
