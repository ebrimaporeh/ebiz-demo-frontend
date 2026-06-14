import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useValidationRuns, useCreateValidationRun } from '@/hooks/usePipeline'
import { useDatasets } from '@/hooks/useDatasets'
import { useAuth } from '@/hooks/useAuth'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import { NativeSelect } from '@/components/ui/Select'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import Sheet from '@/components/ui/Sheet'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { PERMS, VALIDATION_STATUSES } from '@/constants'
import { formatDateTime } from '@/utils/format'
import { QualityBar } from '@/components/common/QualityScore'

export default function ValidationRunsPage() {
  const { hasPermission } = useAuth()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)

  const { data, isLoading } = useValidationRuns({
    page,
    ...(statusFilter && { status: statusFilter }),
  })
  const runs = data?.results ?? []

  const statusVariants = {
    passed: 'success', failed: 'danger', pending: 'warning',
  }

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/pipeline" className="text-xs text-muted hover:text-text mb-2 inline-block">← Pipeline</Link>
          <h1 className="font-heading text-2xl text-text">Validation Runs</h1>
          <p className="text-sm text-muted">{data?.count ?? 0} total</p>
        </div>
        {hasPermission(PERMS.VALIDATE_SILVER) && (
          <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
            New Run
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <NativeSelect
          options={VALIDATION_STATUSES}
          placeholder="All statuses"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="w-44"
        />
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : runs.length === 0 ? (
        <EmptyState title="No validation runs" />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>Dataset</Th>
                <Th>Type</Th>
                <Th>Status</Th>
                <Th>Quality</Th>
                <Th>Run by</Th>
                <Th>Date</Th>
              </tr>
            </Thead>
            <Tbody>
              {runs.map((r) => (
                <Tr key={r.id} onClick={() => navigate({ to: `/pipeline/runs/${r.id}` })}>
                  <Td><span className="font-medium text-text">{r.dataset_name}</span></Td>
                  <Td><Badge variant="info" size="xs">{r.validation_type}</Badge></Td>
                  <Td><Badge variant={statusVariants[r.status] ?? 'default'} size="xs">{r.status}</Badge></Td>
                  <Td className="w-32"><QualityBar score={r.quality_score} /></Td>
                  <Td><span className="text-muted">{r.run_by_name}</span></Td>
                  <Td><span className="text-muted text-xs">{formatDateTime(r.run_at)}</span></Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination page={page} total={data?.count ?? 0} onChange={setPage} />
        </>
      )}

      <Sheet open={createOpen} onClose={() => setCreateOpen(false)} title="New Validation Run" width="max-w-xl">
        <CreateRunForm onSuccess={(id) => { setCreateOpen(false); navigate({ to: `/pipeline/runs/${id}` }) }} />
      </Sheet>
    </div>
  )
}

function CreateRunForm({ onSuccess }) {
  const create = useCreateValidationRun()
  const { data: datasets } = useDatasets({ page_size: 100 })
  const [datasetId, setDatasetId] = useState('')
  const [type, setType] = useState('manual')
  const [notes, setNotes] = useState('')
  const [findings, setFindings] = useState('[]')
  const [error, setError] = useState('')

  const datasetOptions = (datasets?.results ?? []).map((d) => ({
    value: d.id, label: `[${d.layer.toUpperCase()}] ${d.name}`,
  }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      let parsedFindings = []
      try { parsedFindings = JSON.parse(findings) } catch { setError('Invalid JSON in findings.'); return }
      const result = await create.mutateAsync({
        dataset_id: datasetId,
        validation_type: type,
        notes,
        findings: parsedFindings,
        row_results: [],
      })
      onSuccess?.(result.id)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to create validation run.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>
      )}
      <Select
        label="Dataset *"
        options={datasetOptions}
        value={datasetOptions.find((o) => o.value === datasetId) ?? null}
        onChange={(o) => setDatasetId(o?.value ?? '')}
        placeholder="Select a dataset…"
      />
      <NativeSelect
        label="Validation type"
        options={[{ value: 'manual', label: 'Manual' }, { value: 'ai', label: 'AI-Assisted' }]}
        value={type}
        onChange={(e) => setType(e.target.value)}
      />
      <div>
        <label className="text-xs font-medium text-muted uppercase tracking-wide block mb-1">
          Findings (JSON array)
        </label>
        <textarea
          className="w-full h-28 rounded-md border border-border bg-surface text-text text-xs px-3 py-2 font-mono resize-none focus:outline-none focus:border-border2"
          value={findings}
          onChange={(e) => setFindings(e.target.value)}
          placeholder='[{"severity":"warning","rule_code":"R001","description":"...","affected_rows":[],"affected_count":0}]'
        />
      </div>
      <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes…" />
      <Button type="submit" loading={create.isPending} disabled={!datasetId}>
        Submit Run
      </Button>
    </form>
  )
}
