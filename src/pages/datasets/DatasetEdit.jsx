import { useState } from 'react'
import { useUpdateDataset } from '@/hooks/useDatasets'
import { useSectors, useGeographies } from '@/hooks/useTaxonomy'
import Input, { Textarea } from '@/components/ui/Input'
import Select, { SelectSearch, DatePicker } from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import { FREQUENCIES } from '@/constants'

export default function DatasetEditForm({ dataset, onSuccess }) {
  const update = useUpdateDataset()
  const { data: sectors } = useSectors({ page_size: 200 })
  const { data: geos }    = useGeographies({ page_size: 200 })

  const sectorOptions = (sectors?.results ?? []).map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` }))
  const geoOptions    = (geos?.results ?? []).map((g) => ({ value: g.id, label: `${g.name} (${g.level})` }))

  const [form, setForm] = useState({
    name:            dataset.name,
    source_org:      dataset.source_org,
    collector_name:  dataset.collector_name ?? '',
    ref_period_start:dataset.ref_period_start ?? '',
    ref_period_end:  dataset.ref_period_end ?? '',
    frequency:       dataset.frequency ?? '',
    unit:            dataset.unit ?? '',
    description:     dataset.description ?? '',
    methodology:     dataset.methodology ?? '',
    notes:           dataset.notes ?? '',
    license:         dataset.license ?? 'CC BY 4.0',
    sector_scope:    dataset.sector_scope?.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` })) ?? [],
    geography_scope: dataset.geography_scope?.map((g) => ({ value: g.id, label: `${g.name} (${g.level})` })) ?? [],
  })
  const [error, setError] = useState('')

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        ...form,
        sector_scope:    form.sector_scope.map((o) => o.value),
        geography_scope: form.geography_scope.map((o) => o.value),
      }
      await update.mutateAsync({ id: dataset.id, data: payload })
      onSuccess?.()
    } catch (err) {
      setError('Failed to update dataset.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>
      )}
      <Input label="Name" value={form.name} onChange={(e) => set('name', e.target.value)} />
      <Input label="Source organisation" value={form.source_org} onChange={(e) => set('source_org', e.target.value)} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Collector" value={form.collector_name} onChange={(e) => set('collector_name', e.target.value)} />
        <Select
          label="Frequency"
          options={FREQUENCIES}
          value={form.frequency}
          onChange={(opt) => set('frequency', opt?.value ?? '')}
          isClearable
          placeholder="Select frequency…"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <DatePicker
          label="Ref period start"
          value={form.ref_period_start}
          onChange={(v) => set('ref_period_start', v)}
          isClearable
        />
        <DatePicker
          label="Ref period end"
          value={form.ref_period_end}
          onChange={(v) => set('ref_period_end', v)}
          isClearable
        />
      </div>
      <Input label="Unit" value={form.unit} onChange={(e) => set('unit', e.target.value)} />
      <Textarea label="Description" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
      <Textarea label="Methodology" rows={2} value={form.methodology} onChange={(e) => set('methodology', e.target.value)} />
      <Textarea label="Notes" rows={1} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
      <SelectSearch label="Sector scope" isMulti options={sectorOptions} value={form.sector_scope} onChange={(v) => set('sector_scope', v)} />
      <SelectSearch label="Geography scope" isMulti options={geoOptions} value={form.geography_scope} onChange={(v) => set('geography_scope', v)} />
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={update.isPending}>Save changes</Button>
      </div>
    </form>
  )
}
