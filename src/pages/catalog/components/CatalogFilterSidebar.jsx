import { useState } from 'react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'
import { useSectorTree, useGeoTree } from '@/hooks/useTaxonomy'
import Badge from '@/components/ui/Badge'
import { ACCESS_PLAN_KINDS, DATA_TYPES } from '@/constants'

function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-border last:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between w-full py-3 text-xs font-semibold text-text uppercase tracking-wider"
      >
        {title}
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      {open && <div className="pb-3">{children}</div>}
    </div>
  )
}

function TreeNode({ node, selectedId, onSelect, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 1)
  const children = node.children ?? []
  const isSelected = selectedId === node.id

  return (
    <div>
      <div
        className="flex items-center gap-1.5 group"
        style={{ paddingLeft: `${depth * 12}px` }}
      >
        {children.length > 0 ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-0.5 text-muted hover:text-text shrink-0"
          >
            {expanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}
        <button
          type="button"
          onClick={() => onSelect(isSelected ? null : node.id)}
          className={[
            'flex-1 text-left text-xs py-1 px-1.5 rounded transition-colors truncate',
            isSelected
              ? 'bg-accent/10 text-accent font-medium'
              : 'text-muted hover:bg-surface2 hover:text-text',
          ].join(' ')}
        >
          {node.name}
        </button>
      </div>
      {expanded && children.map((child) => (
        <TreeNode
          key={child.id}
          node={child}
          selectedId={selectedId}
          onSelect={onSelect}
          depth={depth + 1}
        />
      ))}
    </div>
  )
}

export default function CatalogFilterSidebar({ filters, onChange }) {
  const { data: sectorTree } = useSectorTree()
  const { data: geoTree }    = useGeoTree()

  const sectors = sectorTree?.results ?? sectorTree ?? []
  const geos    = geoTree?.results ?? geoTree ?? []

  const activeCount = [
    filters.sector, filters.geography, filters.plan_kind, filters.access_tier,
  ].filter(Boolean).length

  function set(key, value) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <aside className="w-56 shrink-0 space-y-0">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-text uppercase tracking-wider">Filters</p>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="flex items-center gap-1 text-xs text-muted hover:text-danger transition-colors"
          >
            <X size={10} />
            Clear all
          </button>
        )}
      </div>

      <div className="rounded-lg border border-border bg-surface divide-y divide-border overflow-hidden">
        {/* Access plan kind */}
        <FilterSection title="Access type">
          <div className="space-y-0.5 px-1">
            {ACCESS_PLAN_KINDS.map(({ value, label, color }) => (
              <button
                key={value}
                type="button"
                onClick={() => set('plan_kind', filters.plan_kind === value ? undefined : value)}
                className={[
                  'flex items-center gap-2 w-full text-left text-xs px-2 py-1.5 rounded transition-colors',
                  filters.plan_kind === value
                    ? 'bg-accent/10 text-accent font-medium'
                    : 'text-muted hover:bg-surface2 hover:text-text',
                ].join(' ')}
              >
                <span className={`w-1.5 h-1.5 rounded-full bg-${color} shrink-0`} />
                {label}
              </button>
            ))}
          </div>
        </FilterSection>

        {/* Sector tree */}
        {sectors.length > 0 && (
          <FilterSection title="Sector">
            <div className="max-h-52 overflow-y-auto px-1">
              {sectors.map((node) => (
                <TreeNode
                  key={node.id}
                  node={node}
                  selectedId={filters.sector}
                  onSelect={(id) => set('sector', id)}
                />
              ))}
            </div>
          </FilterSection>
        )}

        {/* Geography tree */}
        {geos.length > 0 && (
          <FilterSection title="Geography">
            <div className="max-h-48 overflow-y-auto px-1">
              {geos.map((node) => (
                <TreeNode
                  key={node.id}
                  node={node}
                  selectedId={filters.geography}
                  onSelect={(id) => set('geography', id)}
                />
              ))}
            </div>
          </FilterSection>
        )}

        {/* Data type */}
        <FilterSection title="Data type" defaultOpen={false}>
          <div className="space-y-0.5 px-1">
            {DATA_TYPES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => set('data_type', filters.data_type === value ? undefined : value)}
                className={[
                  'flex items-center gap-2 w-full text-left text-xs px-2 py-1.5 rounded transition-colors',
                  filters.data_type === value
                    ? 'bg-accent/10 text-accent font-medium'
                    : 'text-muted hover:bg-surface2 hover:text-text',
                ].join(' ')}
              >
                {label}
              </button>
            ))}
          </div>
        </FilterSection>
      </div>

      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-2">
          {filters.plan_kind && (
            <Badge variant="info" size="xs" className="flex items-center gap-1">
              {ACCESS_PLAN_KINDS.find((k) => k.value === filters.plan_kind)?.label}
              <button onClick={() => set('plan_kind', undefined)}><X size={9} /></button>
            </Badge>
          )}
          {filters.data_type && (
            <Badge variant="default" size="xs" className="flex items-center gap-1">
              {DATA_TYPES.find((d) => d.value === filters.data_type)?.label}
              <button onClick={() => set('data_type', undefined)}><X size={9} /></button>
            </Badge>
          )}
        </div>
      )}
    </aside>
  )
}
