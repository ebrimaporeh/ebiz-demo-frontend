import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts'

const TOOLTIP_STYLE = {
  backgroundColor: '#111827',
  border: '1px solid #1f2937',
  borderRadius: 8,
  fontSize: 12,
  color: '#f1f5f9',
}

function barColor(pct) {
  if (pct > 20) return '#ef4444'  // danger
  if (pct > 5)  return '#f59e0b'  // warning
  return '#22c55e'                 // success
}

export default function MissingDataChart({ columns = [], height = 220 }) {
  const data = columns.map((c) => ({
    name:    c.label,
    missing: c.missing_pct ?? 0,
  }))

  if (!data.length) return null

  return (
    <div>
      <p className="text-xs text-muted mb-3">Missing values per column (% of total rows)</p>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(v) => [`${v}%`, 'Missing']}
            cursor={{ fill: '#1f2937' }}
          />
          <ReferenceLine y={5}  stroke="#f59e0b" strokeDasharray="4 2" strokeWidth={1} />
          <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="4 2" strokeWidth={1} />
          <Bar dataKey="missing" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={barColor(entry.missing)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-[10px] text-muted mt-1 text-right">
        Yellow dashed = 5% threshold · Red dashed = 20% threshold
      </p>
    </div>
  )
}
