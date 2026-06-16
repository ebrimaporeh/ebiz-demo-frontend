import Badge from '@/components/ui/Badge'

const SEVERITY_VARIANT = {
  info:     'info',
  warning:  'warning',
  error:    'danger',
  critical: 'danger',
}

const SEVERITY_ORDER = { critical: 0, error: 1, warning: 2, info: 3 }

export default function FindingsList({ findings = [], emptyMessage = 'No findings.' }) {
  if (findings.length === 0) {
    return <p className="text-sm text-success py-2">{emptyMessage}</p>
  }

  const sorted = [...findings].sort(
    (a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9),
  )

  return (
    <div className="space-y-2">
      {sorted.map((f, i) => (
        <div key={f.id ?? i} className="p-3 bg-surface2 rounded-md border border-border">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={SEVERITY_VARIANT[f.severity] ?? 'default'} size="xs">
              {f.severity}
            </Badge>
            <code className="text-xs text-muted font-mono">{f.rule_code}</code>
            {f.affected_count > 0 && (
              <span className="text-xs text-muted ml-auto">{f.affected_count} row{f.affected_count !== 1 ? 's' : ''}</span>
            )}
          </div>
          <p className="text-sm text-text">{f.description}</p>
        </div>
      ))}
    </div>
  )
}
