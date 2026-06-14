import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Plus, Search, Filter, Archive, RotateCcw } from 'lucide-react'
import { useDatasets, useCreateDataset } from '@/hooks/useDatasets'
import { useSectors, useGeographies } from '@/hooks/useTaxonomy'
import { useAuth } from '@/hooks/useAuth'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { NativeSelect } from '@/components/ui/Select'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/Tabs'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import LayerBadge from '@/components/common/LayerBadge'
import Sheet from '@/components/ui/Sheet'
import DatasetCreateForm from './DatasetCreate'
import { PERMS, DATA_TYPES, LAYERS } from '@/constants'
import { formatDate } from '@/utils/format'
import { QualityBar } from '@/components/common/QualityScore'

const LAYERS_TABS = [
  { value: '',       label: 'All' },
  { value: 'bronze', label: 'Bronze' },
  { value: 'silver', label: 'Silver' },
  { value: 'gold',   label: 'Gold' },
]

export default function DatasetListPage() {
  const { hasPermission } = useAuth()
  const navigate = useNavigate()

  const [layer, setLayer] = useState('')
  const [search, setSearch] = useState('')
  const [dataType, setDataType] = useState('')
  const [page, setPage] = useState(1)
  const [archived, setArchived] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)

  const filters = {
    page,
    page_size: 20,
    ...(layer && { layer }),
    ...(search && { search }),
    ...(dataType && { data_type: dataType }),
    is_archived: archived,
  }

  const { data, isLoading, isFetching } = useDatasets(filters)
  const datasets = data?.results ?? []

  return (
    <div className="p-8 max-w-screen-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl text-text">Datasets</h1>
          <p className="text-sm text-muted mt-0.5">
            {data?.count ?? 0} dataset{data?.count !== 1 ? 's' : ''}
            {isFetching && !isLoading ? ' · refreshing…' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={archived ? <RotateCcw size={14} /> : <Archive size={14} />}
            onClick={() => { setArchived((v) => !v); setPage(1) }}
          >
            {archived ? 'Active' : 'Archived'}
          </Button>
          {hasPermission(PERMS.INGEST_BRONZE) && (
            <Button
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() => setCreateOpen(true)}
            >
              Ingest Dataset
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Input
          placeholder="Search datasets…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          leftIcon={<Search size={14} />}
          className="w-64"
        />
        <NativeSelect
          options={DATA_TYPES}
          placeholder="All data types"
          value={dataType}
          onChange={(e) => { setDataType(e.target.value); setPage(1) }}
          className="w-44"
        />
      </div>

      {/* Layer tabs */}
      <Tabs value={layer} onChange={(v) => { setLayer(v); setPage(1) }}>
        <TabList>
          {LAYERS_TABS.map((t) => (
            <Tab key={t.value} value={t.value}>{t.label}</Tab>
          ))}
        </TabList>
      </Tabs>

      {/* Table */}
      {isLoading ? (
        <PageSpinner />
      ) : datasets.length === 0 ? (
        <EmptyState
          title="No datasets found"
          description="Try adjusting your filters, or ingest a new dataset."
          action={
            hasPermission(PERMS.INGEST_BRONZE) && (
              <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
                Ingest Dataset
              </Button>
            )
          }
        />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>Name</Th>
                <Th>Layer</Th>
                <Th>Type</Th>
                <Th>Source</Th>
                <Th>Quality</Th>
                <Th>Submitted</Th>
              </tr>
            </Thead>
            <Tbody>
              {datasets.map((d) => (
                <Tr
                  key={d.id}
                  onClick={() => navigate({ to: `/datasets/${d.id}` })}
                >
                  <Td>
                    <span className="font-medium text-text">{d.name}</span>
                  </Td>
                  <Td><LayerBadge layer={d.layer} /></Td>
                  <Td>
                    <span className="text-muted text-xs">
                      {DATA_TYPES.find((t) => t.value === d.data_type)?.label ?? d.data_type}
                    </span>
                  </Td>
                  <Td><span className="text-muted">{d.source_org}</span></Td>
                  <Td className="w-32"><QualityBar score={d.quality_score} /></Td>
                  <Td>
                    <span className="text-muted text-xs">{formatDate(d.submitted_at)}</span>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination
            page={page}
            total={data?.count ?? 0}
            onChange={setPage}
          />
        </>
      )}

      {/* Create Sheet */}
      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ingest New Dataset"
        description="Create a new Bronze-layer dataset"
        width="max-w-2xl"
      >
        <DatasetCreateForm onSuccess={(id) => {
          setCreateOpen(false)
          navigate({ to: `/datasets/${id}` })
        }} />
      </Sheet>
    </div>
  )
}
