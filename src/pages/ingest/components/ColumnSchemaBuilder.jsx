import { nanoid } from 'nanoid'
import { Plus, Trash2, GripVertical, Wand2 } from 'lucide-react'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import { COLUMN_TYPES } from '@/constants'

function labelToKey(label) {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'col'
}

export function newColumn(overrides = {}) {
  return {
    id: nanoid(6),
    key: '',
    label: '',
    data_type: 'text',
    required: false,
    order: 0,
    ...overrides,
  }
}

export default function ColumnSchemaBuilder({ columns, onChange, suggestedColumns }) {
  function addColumn() {
    onChange([...columns, newColumn({ order: columns.length })])
  }

  function removeColumn(id) {
    onChange(columns.filter((c) => c.id !== id))
  }

  function updateColumn(id, patch) {
    onChange(
      columns.map((c) => {
        if (c.id !== id) return c
        const updated = { ...c, ...patch }
        // Auto-generate key from label if key hasn't been manually edited
        if (patch.label !== undefined && !c._keyEdited) {
          updated.key = labelToKey(patch.label)
        }
        if (patch.key !== undefined) {
          updated._keyEdited = true
          updated.key = patch.key
        }
        return updated
      }),
    )
  }

  function useSuggested() {
    const cols = suggestedColumns.map((s, i) => ({
      id: nanoid(6),
      key: s.key,
      label: s.label,
      data_type: s.data_type,
      required: s.required ?? false,
      order: i,
      _keyEdited: true,
    }))
    onChange(cols)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted uppercase tracking-wide">
          Columns ({columns.length})
        </span>
        <div className="flex gap-2">
          {suggestedColumns?.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              leftIcon={<Wand2 size={12} />}
              onClick={useSuggested}
            >
              Use suggested
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="xs"
            leftIcon={<Plus size={12} />}
            onClick={addColumn}
          >
            Add column
          </Button>
        </div>
      </div>

      {columns.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted text-xs">
          No columns defined. Use "Use suggested" to start with type-specific defaults, or add columns manually.
        </div>
      )}

      {/* Header row */}
      {columns.length > 0 && (
        <div className="grid grid-cols-[24px_1fr_1fr_140px_80px_32px] gap-2 px-1">
          {['', 'Key', 'Label', 'Type', 'Required', ''].map((h) => (
            <span key={h} className="text-[10px] font-semibold text-muted uppercase tracking-wide">
              {h}
            </span>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {columns.map((col, idx) => (
          <div
            key={col.id}
            className="grid grid-cols-[24px_1fr_1fr_140px_80px_32px] gap-2 items-center bg-surface2 rounded-lg px-2 py-2"
          >
            {/* Drag handle (visual only) */}
            <GripVertical size={14} className="text-muted cursor-grab" />

            {/* Key */}
            <Input
              value={col.key}
              onChange={(e) => updateColumn(col.id, { key: e.target.value })}
              placeholder={`col_${idx + 1}`}
              className="font-mono text-xs"
            />

            {/* Label */}
            <Input
              value={col.label}
              onChange={(e) => updateColumn(col.id, { label: e.target.value })}
              placeholder="Column label"
            />

            {/* Type */}
            <Select
              options={COLUMN_TYPES}
              value={col.data_type}
              onChange={(opt) => updateColumn(col.id, { data_type: opt?.value ?? '' })}
            />

            {/* Required */}
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-muted">
              <input
                type="checkbox"
                checked={col.required}
                onChange={(e) => updateColumn(col.id, { required: e.target.checked })}
                className="accent-accent w-3.5 h-3.5"
              />
              Required
            </label>

            {/* Delete */}
            <button
              type="button"
              onClick={() => removeColumn(col.id)}
              className="w-7 h-7 flex items-center justify-center rounded text-muted hover:text-danger hover:bg-danger/10 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
