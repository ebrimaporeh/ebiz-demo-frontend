import { nanoid } from 'nanoid'
import { Plus, Trash2 } from 'lucide-react'
import Button from '@/components/ui/Button'

function newRow(columns) {
  const data = {}
  columns.forEach((col) => { data[col.key] = '' })
  return { _id: nanoid(6), ...data }
}

export default function ManualDataGrid({ columns, rows, onChange }) {
  function addRow() {
    onChange([...rows, newRow(columns)])
  }

  function removeRow(id) {
    onChange(rows.filter((r) => r._id !== id))
  }

  function updateCell(rowId, key, value) {
    onChange(rows.map((r) => (r._id === rowId ? { ...r, [key]: value } : r)))
  }

  if (columns.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted text-xs">
        Define at least one column above before entering row data.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted uppercase tracking-wide">
          Rows ({rows.length})
        </span>
        <Button
          type="button"
          variant="secondary"
          size="xs"
          leftIcon={<Plus size={12} />}
          onClick={addRow}
        >
          Add row
        </Button>
      </div>

      {rows.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-4 text-center text-muted text-xs">
          No rows yet. Click "Add row" to start entering data.
        </div>
      )}

      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-xs min-w-max">
            <thead>
              <tr className="border-b border-border bg-surface2">
                <th className="w-9 px-2 py-2 text-left text-muted font-medium">#</th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-2 py-2 text-left text-muted font-medium whitespace-nowrap"
                  >
                    {col.label}
                    <span className="ml-1 text-[10px] text-muted/60 font-normal">[{col.data_type}]</span>
                    {col.required && <span className="ml-0.5 text-danger">*</span>}
                  </th>
                ))}
                <th className="w-9 px-2 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={row._id}
                  className="border-b border-border/50 last:border-0 hover:bg-surface2/50 transition-colors"
                >
                  <td className="px-2 py-1 text-muted text-center">{idx + 1}</td>
                  {columns.map((col) => (
                    <td key={col.key} className="px-1 py-1">
                      <input
                        type={col.data_type === 'date' ? 'date' : col.data_type === 'number' || col.data_type === 'percentage' || col.data_type === 'currency' ? 'number' : col.data_type === 'boolean' ? 'checkbox' : 'text'}
                        checked={col.data_type === 'boolean' ? row[col.key] === 'true' || row[col.key] === true : undefined}
                        value={col.data_type === 'boolean' ? undefined : (row[col.key] ?? '')}
                        onChange={(e) =>
                          updateCell(
                            row._id,
                            col.key,
                            col.data_type === 'boolean' ? String(e.target.checked) : e.target.value,
                          )
                        }
                        placeholder={col.data_type === 'boolean' ? undefined : col.label}
                        className={[
                          'w-full rounded border border-border bg-surface text-text text-xs',
                          col.data_type === 'boolean'
                            ? 'w-4 h-4 accent-accent'
                            : 'px-2 h-7 placeholder:text-muted/50 focus:outline-none focus:border-border2',
                        ].join(' ')}
                      />
                    </td>
                  ))}
                  <td className="px-1 py-1 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(row._id)}
                      className="w-6 h-6 flex items-center justify-center rounded text-muted hover:text-danger hover:bg-danger/10 transition-colors mx-auto"
                    >
                      <Trash2 size={11} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
