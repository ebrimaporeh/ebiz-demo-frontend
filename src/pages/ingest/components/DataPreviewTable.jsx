const TYPE_COLORS = {
  text:       'text-muted',
  number:     'text-info',
  percentage: 'text-success',
  currency:   'text-accent',
  date:       'text-warning',
  boolean:    'text-danger',
}

const MAX_PREVIEW_ROWS = 100

export default function DataPreviewTable({ columns, rows, maxRows = MAX_PREVIEW_ROWS }) {
  if (columns.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted text-xs">
        No data to preview yet.
      </div>
    )
  }

  const visibleRows = rows.slice(0, maxRows)
  const hidden = rows.length - visibleRows.length

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          {columns.length} column{columns.length !== 1 ? 's' : ''} ·{' '}
          {rows.length} row{rows.length !== 1 ? 's' : ''}
          {hidden > 0 && ` (showing first ${maxRows})`}
        </span>
        <div className="flex gap-3">
          {columns.map((col) => (
            <span key={col.key} className={`font-mono text-[10px] ${TYPE_COLORS[col.data_type] ?? 'text-muted'}`}>
              {col.data_type}
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-auto rounded-lg border border-border max-h-[440px]">
        <table className="w-full text-xs min-w-max border-collapse">
          <thead className="sticky top-0 z-10">
            <tr className="bg-surface2">
              <th className="px-3 py-2 text-left text-muted font-medium border-b border-border w-9">
                #
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-3 py-2 text-left border-b border-border whitespace-nowrap"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-text font-semibold">{col.label}</span>
                    <span className={`font-mono text-[10px] font-normal ${TYPE_COLORS[col.data_type] ?? 'text-muted'}`}>
                      {col.key} · {col.data_type}
                      {col.required && <span className="ml-1 text-danger">required</span>}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-3 py-6 text-center text-muted">
                  No rows entered yet.
                </td>
              </tr>
            )}
            {visibleRows.map((row, i) => (
              <tr
                key={row._id ?? i}
                className="border-b border-border/40 last:border-0 hover:bg-surface2/40 transition-colors"
              >
                <td className="px-3 py-1.5 text-muted text-center">{i + 1}</td>
                {columns.map((col) => {
                  const val = row[col.key] ?? ''
                  const isEmpty = val === '' || val == null
                  return (
                    <td key={col.key} className="px-3 py-1.5 max-w-[200px] truncate">
                      {isEmpty ? (
                        <span className="text-muted/40 italic">—</span>
                      ) : (
                        <span
                          className={[
                            'font-mono',
                            col.data_type === 'number' || col.data_type === 'currency' || col.data_type === 'percentage'
                              ? 'text-info tabular-nums'
                              : col.data_type === 'date'
                              ? 'text-warning'
                              : col.data_type === 'boolean'
                              ? val === 'true' || val === '1' || val === 'yes'
                                ? 'text-success'
                                : 'text-danger'
                              : 'text-text',
                          ].join(' ')}
                        >
                          {String(val)}
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hidden > 0 && (
        <p className="text-xs text-muted text-center">
          + {hidden} more rows not shown in preview — all rows will be submitted.
        </p>
      )}
    </div>
  )
}
