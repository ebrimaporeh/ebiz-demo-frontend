import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowUp, ArrowDown, Plus, ChevronDown } from 'lucide-react'
import {
  usePromotionRequests, useCreatePromotion, useCreateDemotion,
} from '@/hooks/usePipeline'
import { useDatasets } from '@/hooks/useDatasets'
import { useAuth } from '@/hooks/useAuth'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Select, { SelectSearch } from '@/components/ui/Select'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import Sheet from '@/components/ui/Sheet'
import Input from '@/components/ui/Input'
import LayerBadge from '@/components/common/LayerBadge'
import { PERMS, PROMOTION_STATUSES } from '@/constants'
import { formatDateTime } from '@/utils/format'

const KIND_TABS = [
  { id: '',          label: 'All Requests' },
  { id: 'promotion', label: 'Promotions' },
  { id: 'demotion',  label: 'Demotions' },
]

const STATUS_VARIANT = { pending: 'warning', approved: 'success', rejected: 'danger' }

function KindBadge({ kind }) {
  return kind === 'demotion'
    ? <Badge variant="danger" size="xs"><ArrowDown size={9} className="inline mr-0.5" />Demotion</Badge>
    : <Badge variant="info" size="xs"><ArrowUp size={9} className="inline mr-0.5" />Promotion</Badge>
}

export default function RequestsPage() {
  const { hasPermission } = useAuth()
  const navigate          = useNavigate()
  const [kindFilter, setKindFilter]     = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage]                 = useState(1)
  const [promoteOpen, setPromoteOpen]   = useState(false)
  const [demoteOpen, setDemoteOpen]     = useState(false)

  const { data, isLoading } = usePromotionRequests({
    page,
    ...(statusFilter && { status: statusFilter }),
    ...(kindFilter   && { kind: kindFilter }),
  })
  const requests = data?.results ?? []

  function handleKindTab(kind) {
    setKindFilter(kind)
    setPage(1)
  }

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/pipeline" className="text-xs text-muted hover:text-text mb-2 inline-block">← Pipeline</Link>
          <h1 className="font-heading text-2xl text-text">Pipeline Requests</h1>
          <p className="text-sm text-muted">{data?.count ?? 0} total promotion &amp; demotion requests</p>
        </div>
        <div className="flex items-center gap-2">
          {hasPermission(PERMS.VALIDATE_SILVER) && (
            <Button size="sm" leftIcon={<ArrowUp size={13} />} onClick={() => setPromoteOpen(true)}>
              Request Promotion
            </Button>
          )}
          {hasPermission(PERMS.PROMOTE_GOLD) && (
            <Button size="sm" variant="danger" leftIcon={<ArrowDown size={13} />} onClick={() => setDemoteOpen(true)}>
              Request Demotion
            </Button>
          )}
        </div>
      </div>

      {/* Kind tabs */}
      <div className="flex gap-1 p-1 bg-surface2 rounded-lg w-fit">
        {KIND_TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleKindTab(id)}
            className={[
              'px-4 py-2 rounded-md text-xs font-medium transition-colors',
              kindFilter === id ? 'bg-surface text-accent shadow-sm' : 'text-muted hover:text-text',
            ].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Status filter */}
      <Select
        options={PROMOTION_STATUSES}
        placeholder="All statuses"
        value={statusFilter}
        onChange={(opt) => { setStatusFilter(opt?.value ?? ''); setPage(1) }}
        isClearable
        wrapperClassName="w-44"
      />

      {isLoading ? (
        <PageSpinner />
      ) : requests.length === 0 ? (
        <EmptyState title="No requests found" />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>Dataset</Th>
                <Th>Kind</Th>
                <Th>Transition</Th>
                <Th>Status</Th>
                <Th>Requested by</Th>
                <Th>Reviewed by</Th>
                <Th>Date</Th>
              </tr>
            </Thead>
            <Tbody>
              {requests.map((p) => (
                <Tr key={p.id} onClick={() => navigate({ to: `/pipeline/promotions/${p.id}` })}>
                  <Td><span className="font-medium text-text">{p.dataset_name}</span></Td>
                  <Td><KindBadge kind={p.kind} /></Td>
                  <Td>
                    <div className="flex items-center gap-1.5">
                      <LayerBadge layer={p.from_layer} size="xs" />
                      <span className="text-muted text-xs">{p.kind === 'demotion' ? '↓' : '↑'}</span>
                      <LayerBadge layer={p.to_layer} size="xs" />
                    </div>
                  </Td>
                  <Td><Badge variant={STATUS_VARIANT[p.status] ?? 'default'} size="xs">{p.status}</Badge></Td>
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

      {/* Promotion request sheet */}
      <Sheet open={promoteOpen} onClose={() => setPromoteOpen(false)} title="Request Promotion" width="max-w-lg">
        <RequestForm
          kind="promotion"
          onSuccess={(id) => { setPromoteOpen(false); navigate({ to: `/pipeline/promotions/${id}` }) }}
        />
      </Sheet>

      {/* Demotion request sheet */}
      <Sheet open={demoteOpen} onClose={() => setDemoteOpen(false)} title="Request Demotion" width="max-w-lg">
        <RequestForm
          kind="demotion"
          onSuccess={(id) => { setDemoteOpen(false); navigate({ to: `/pipeline/promotions/${id}` }) }}
        />
      </Sheet>
    </div>
  )
}

function RequestForm({ kind, onSuccess }) {
  const createPromotion = useCreatePromotion()
  const createDemotion  = useCreateDemotion()
  const { data: datasets } = useDatasets({ page_size: 100 })
  const [datasetId, setDatasetId] = useState('')
  const [notes, setNotes]         = useState('')
  const [error, setError]         = useState('')

  const isPromotion = kind === 'promotion'
  const mutate      = isPromotion ? createPromotion : createDemotion
  const isPending   = mutate.isPending

  const options = (datasets?.results ?? [])
    .filter((d) => {
      if (d.is_archived) return false
      return isPromotion ? d.layer !== 'gold' : d.layer !== 'bronze'
    })
    .map((d) => ({ value: d.id, label: `[${d.layer.toUpperCase()}] ${d.name}` }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const result = await mutate.mutateAsync({ dataset_id: datasetId, notes })
      onSuccess?.(result.id)
    } catch (err) {
      setError(err?.response?.data?.detail || `Failed to create ${kind} request.`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {kind === 'demotion' && (
        <div className="flex items-start gap-2 rounded-lg bg-danger/10 border border-danger/20 px-3 py-2 text-xs text-danger">
          <ArrowDown size={13} className="shrink-0 mt-0.5" />
          <span>
            A demotion moves the dataset <strong>down</strong> in the pipeline (Gold→Silver or Silver→Bronze).
            This removes it from its current quality tier and requires a review before taking effect.
          </span>
        </div>
      )}
      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>
      )}
      <SelectSearch
        label={`Dataset to ${kind} *`}
        options={options}
        value={options.find((o) => o.value === datasetId) ?? null}
        onChange={(o) => setDatasetId(o?.value ?? '')}
        placeholder={`Select dataset to ${kind}…`}
      />
      <Input label="Reason / Notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Describe why this action is needed…" />
      <Button type="submit" loading={isPending} disabled={!datasetId} variant={kind === 'demotion' ? 'danger' : 'primary'}>
        Submit {isPromotion ? 'Promotion' : 'Demotion'} Request
      </Button>
    </form>
  )
}
