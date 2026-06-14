import { useState } from 'react'
import { Plus, ChevronRight, ChevronDown } from 'lucide-react'
import {
  useSectorTree, useCreateSector, useDeactivateSector,
  useGeoTree, useCreateGeo, useDeactivateGeo,
} from '@/hooks/useTaxonomy'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Sheet from '@/components/ui/Sheet'
import Input from '@/components/ui/Input'
import { NativeSelect } from '@/components/ui/Select'
import Badge from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'

function TreeNode({ node, depth = 0, onDeactivate }) {
  const [expanded, setExpanded] = useState(depth < 1)
  const hasChildren = node.children?.length > 0

  return (
    <div style={{ marginLeft: depth * 16 }}>
      <div className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-surface2 group">
        <button
          className="shrink-0 w-4 h-4 flex items-center justify-center text-muted"
          onClick={() => setExpanded((v) => !v)}
        >
          {hasChildren ? (
            expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />
          ) : (
            <span className="w-2 h-2 rounded-full bg-border block" />
          )}
        </button>
        <code className="text-xs text-accent font-mono">{node.code}</code>
        <span className="text-sm text-text">{node.name}</span>
        {!node.is_active && <Badge variant="warning" size="xs">Inactive</Badge>}
        <button
          className="ml-auto opacity-0 group-hover:opacity-100 text-xs text-muted hover:text-danger transition-all"
          onClick={() => onDeactivate(node.id)}
        >
          Deactivate
        </button>
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} onDeactivate={onDeactivate} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function TaxonomyPage() {
  const { data: sectorTree, isLoading: sectorsLoading } = useSectorTree()
  const { data: geoTree,    isLoading: geosLoading }    = useGeoTree()
  const createSector = useCreateSector()
  const deactivateSector = useDeactivateSector()
  const createGeo = useCreateGeo()
  const deactivateGeo = useDeactivateGeo()

  const [sectorSheet, setSectorSheet] = useState(false)
  const [geoSheet,    setGeoSheet]    = useState(false)
  const [sectorForm,  setSectorForm]  = useState({ code: '', name: '' })
  const [geoForm,     setGeoForm]     = useState({ code: '', name: '', level: 'country' })
  const [error, setError] = useState('')

  async function handleCreateSector(e) {
    e.preventDefault()
    setError('')
    try {
      await createSector.mutateAsync(sectorForm)
      setSectorSheet(false)
      setSectorForm({ code: '', name: '' })
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to create sector.')
    }
  }

  async function handleCreateGeo(e) {
    e.preventDefault()
    setError('')
    try {
      await createGeo.mutateAsync(geoForm)
      setGeoSheet(false)
      setGeoForm({ code: '', name: '', level: 'country' })
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to create geography.')
    }
  }

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl text-text">Taxonomy</h1>
        <p className="text-sm text-muted">Manage sector and geography classification trees</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Sectors */}
        <Card>
          <CardHeader>
            <CardTitle>Sectors</CardTitle>
            <Button size="xs" leftIcon={<Plus size={12} />} onClick={() => setSectorSheet(true)}>
              Add Sector
            </Button>
          </CardHeader>
          {sectorsLoading ? (
            <PageSpinner />
          ) : !sectorTree?.length ? (
            <EmptyState title="No sectors" />
          ) : (
            <div className="max-h-[60vh] overflow-y-auto">
              {(Array.isArray(sectorTree) ? sectorTree : []).map((node) => (
                <TreeNode
                  key={node.id}
                  node={node}
                  onDeactivate={(id) => deactivateSector.mutate(id)}
                />
              ))}
            </div>
          )}
        </Card>

        {/* Geographies */}
        <Card>
          <CardHeader>
            <CardTitle>Geographies</CardTitle>
            <Button size="xs" leftIcon={<Plus size={12} />} onClick={() => setGeoSheet(true)}>
              Add Geography
            </Button>
          </CardHeader>
          {geosLoading ? (
            <PageSpinner />
          ) : !geoTree?.length ? (
            <EmptyState title="No geographies" />
          ) : (
            <div className="max-h-[60vh] overflow-y-auto">
              {(Array.isArray(geoTree) ? geoTree : []).map((node) => (
                <TreeNode
                  key={node.id}
                  node={node}
                  onDeactivate={(id) => deactivateGeo.mutate(id)}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Sector Sheet */}
      <Sheet open={sectorSheet} onClose={() => setSectorSheet(false)} title="Add Sector Node" width="max-w-md">
        <form onSubmit={handleCreateSector} className="space-y-4">
          {error && <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>}
          <Input
            label="Code *"
            placeholder="e.g. AGR or AGR-CROPS"
            value={sectorForm.code}
            onChange={(e) => setSectorForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            required
          />
          <Input
            label="Name *"
            placeholder="e.g. Agriculture"
            value={sectorForm.name}
            onChange={(e) => setSectorForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Button type="submit" loading={createSector.isPending}>Create Sector</Button>
        </form>
      </Sheet>

      {/* Geography Sheet */}
      <Sheet open={geoSheet} onClose={() => setGeoSheet(false)} title="Add Geography Node" width="max-w-md">
        <form onSubmit={handleCreateGeo} className="space-y-4">
          {error && <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>}
          <Input
            label="Code *"
            placeholder="e.g. GM or GM-BJ"
            value={geoForm.code}
            onChange={(e) => setGeoForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            required
          />
          <Input
            label="Name *"
            placeholder="e.g. Gambia"
            value={geoForm.name}
            onChange={(e) => setGeoForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <NativeSelect
            label="Level"
            options={[
              { value: 'country',    label: 'Country' },
              { value: 'region',     label: 'Region / LGA' },
              { value: 'district',   label: 'District' },
              { value: 'settlement', label: 'Settlement' },
            ]}
            value={geoForm.level}
            onChange={(e) => setGeoForm((f) => ({ ...f, level: e.target.value }))}
          />
          <Button type="submit" loading={createGeo.isPending}>Create Geography</Button>
        </form>
      </Sheet>
    </div>
  )
}
