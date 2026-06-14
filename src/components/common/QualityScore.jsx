export default function QualityScore({ score, size = 'sm' }) {
  if (score == null) return <span className="text-muted text-xs">—</span>

  const pct = Math.round(score)
  const color =
    pct >= 85 ? 'text-success' :
    pct >= 70 ? 'text-warning' :
    'text-danger'

  const textSize = size === 'lg' ? 'text-2xl font-bold' : 'text-sm font-semibold'

  return (
    <span className={[textSize, color].join(' ')}>
      {pct}
      <span className="text-xs font-normal opacity-70 ml-0.5">/100</span>
    </span>
  )
}

export function QualityBar({ score }) {
  if (score == null) return null
  const pct = Math.min(100, Math.max(0, score))
  const color =
    pct >= 85 ? 'bg-success' :
    pct >= 70 ? 'bg-warning' :
    'bg-danger'

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className={[color, 'h-full rounded-full transition-all'].join(' ')}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-muted w-8 text-right">{Math.round(pct)}</span>
    </div>
  )
}
