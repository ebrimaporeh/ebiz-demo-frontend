import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

const TOOLTIP_STYLE = {
  backgroundColor: '#111827',
  border: '1px solid #1f2937',
  borderRadius: 8,
  fontSize: 12,
  color: '#f1f5f9',
}

export default function BarChartWidget({
  data = [],
  dataKey,
  xKey = 'name',
  color = '#f59e0b',
  colors,
  height = 180,
  formatter,
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 11, fill: '#6b7280' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#6b7280' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={formatter}
          cursor={{ fill: '#1f2937' }}
        />
        <Bar dataKey={dataKey} radius={[4, 4, 0, 0]}>
          {colors
            ? data.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))
            : <Cell fill={color} />}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
