import Badge from '@/components/ui/Badge'

const NUMERIC_TYPES = new Set(['number', 'percentage', 'currency'])

function fmt(v, decimals = 2) {
  if (v == null) return '—'
  return typeof v === 'number' ? v.toFixed(decimals) : String(v)
}

function MissingPill({ pct }) {
  if (pct === 0) return <span className="text-success text-xs">0%</span>
  const variant = pct > 20 ? 'danger' : pct > 5 ? 'warning' : 'info'
  return <Badge variant={variant} size="xs">{pct}%</Badge>
}

export default function ColumnStatsTable({ columns = [] }) {
  if (!columns.length) return <p className="text-sm text-muted">No column data.</p>

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border">
            {['Column', 'Type', 'Total', 'Missing', 'Unique', 'Mean', 'Std', 'Min', 'Max', 'Outliers'].map((h) => (
              <th key={h} className="text-left py-2 pr-4 text-muted font-medium last:pr-0">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {columns.map((col) => {
            const isNum = NUMERIC_TYPES.has(col.data_type)
            return (
              <tr key={col.key} className="border-b border-border/50 hover:bg-surface2 transition-colors">
                <td className="py-2 pr-4">
                  <div>
                    <span className="font-medium text-text">{col.label}</span>
                    <code className="block text-muted font-mono text-[10px] mt-0.5">{col.key}</code>
                  </div>
                </td>
                <td className="pr-4">
                  <Badge variant="info" size="xs">{col.data_type}</Badge>
                  {col.required && <span className="ml-1 text-[10px] text-warning">req</span>}
                </td>
                <td className="pr-4 text-muted">{col.total ?? '—'}</td>
                <td className="pr-4"><MissingPill pct={col.missing_pct ?? 0} /></td>
                <td className="pr-4 text-muted">{col.unique_count ?? '—'}</td>
                <td className="pr-4 text-info">{isNum ? fmt(col.mean) : '—'}</td>
                <td className="pr-4 text-muted">{isNum ? fmt(col.std) : '—'}</td>
                <td className="pr-4 text-muted">{isNum ? fmt(col.min) : '—'}</td>
                <td className="pr-4 text-muted">{isNum ? fmt(col.max) : '—'}</td>
                <td className="text-right">
                  {isNum && col.outlier_count > 0 ? (
                    <Badge variant="warning" size="xs">{col.outlier_count}</Badge>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
