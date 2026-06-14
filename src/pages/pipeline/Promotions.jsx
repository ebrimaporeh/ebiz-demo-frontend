import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { usePromotionRequests, useCreatePromotion } from '@/hooks/usePipeline'
import { useDatasets } from '@/hooks/useDatasets'
import { useAuth } from '@/hooks/useAuth'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { NativeSelect } from '@/components/ui/Select'
import Select from '@/components/ui/Select'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import Sheet from '@/components/ui/Sheet'
import Input from '@/components/ui/Input'
import LayerBadge from '@/components/common/LayerBadge'
import { PERMS, PROMOTION_STATUSES } from '@/constants'
import { formatDateTime } from '@/utils/format'

export default function PromotionsPage() {
  const { hasPermission } = useAuth()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)

  const { data, isLoading } = usePromotionRequests({
    page,
    ...(statusFilter && { status: statusFilter }),
  })
  const promos = data?.results ?? []

  const statusVariants = {
    pending: 'warning', approved: 'success', rejected: 'danger',
  }

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/pipeline" className="text-xs text-muted hover:text-text mb-2 inline-block">← Pipeline</Link>
          <h1 className="font-heading text-2xl text-text">Promotion Requests</h1>
          <p className="text-sm text-muted">{data?.count ?? 0} total</p>
        </div>
        {hasPermission(PERMS.VALIDATE_SILVER) && (
          <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
            Request Promotion
          </Button>
        )}
      </div>

      <NativeSelect
        options={PROMOTION_STATUSES}
        placeholder="All statuses"
        value={statusFilter}
        onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
        className="w-44"
      />

      {isLoading ? (
        <PageSpinner />
      ) : promos.length === 0 ? (
        <EmptyState title="No promotion requests" />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>Dataset</Th>
                <Th>Transition</Th>
                <Th>Status</Th>
                <Th>Requested by</Th>
                <Th>Reviewed by</Th>
                <Th>Date</Th>
              </tr>
            </Thead>
            <Tbody>
              {promos.map((p) => (
                <Tr key={p.id} onClick={() => navigate({ to: `/pipeline/promotions/${p.id}` })}>
                  <Td><span className="font-medium text-text">{p.dataset_name}</span></Td>
                  <Td>
                    <div className="flex items-center gap-1.5">
                      <LayerBadge layer={p.from_layer} size="xs" />
                      <span className="text-muted text-xs">→</span>
                      <LayerBadge layer={p.to_layer} size="xs" />
                    </div>
                  </Td>
                  <Td><Badge variant={statusVariants[p.status] ?? 'default'} size="xs">{p.status}</Badge></Td>
                  <Td><span className="text-muted">{p.requested_by_name}</span></Td>
                  <Td><span className="text-muted">{p.reviewed_by_name ?? '—'}</span></Td>
                  <Td><span className="text-muted text-xs">{formatDateTime(p.requested_at)}</span></Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination page={page} total={data?.count ?? 0} onChange={setPage} />
        </>
      )}

      <Sheet open={createOpen} onClose={() => setCreateOpen(false)} title="Request Promotion" width="max-w-lg">
        <CreatePromotionForm onSuccess={(id) => { setCreateOpen(false); navigate({ to: `/pipeline/promotions/${id}` }) }} />
      </Sheet>
    </div>
  )
}

function CreatePromotionForm({ onSuccess }) {
  const create = useCreatePromotion()
  const { data: datasets } = useDatasets({ page_size: 100 })
  const [datasetId, setDatasetId] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const options = (datasets?.results ?? [])
    .filter((d) => d.layer !== 'gold' && !d.is_archived)
    .map((d) => ({ value: d.id, label: `[${d.layer.toUpperCase()}] ${d.name}` }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const result = await create.mutateAsync({ dataset_id: datasetId, notes })
      onSuccess?.(result.id)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to create promotion request.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>
      )}
      <Select
        label="Dataset *"
        options={options}
        value={options.find((o) => o.value === datasetId) ?? null}
        onChange={(o) => setDatasetId(o?.value ?? '')}
        placeholder="Select dataset to promote…"
      />
      <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes…" />
      <Button type="submit" loading={create.isPending} disabled={!datasetId}>
        Submit Request
      </Button>
    </form>
  )
}
