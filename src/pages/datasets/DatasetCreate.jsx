import { useState } from 'react'
import { useCreateDataset } from '@/hooks/useDatasets'
import { useSectors, useGeographies } from '@/hooks/useTaxonomy'
import Input, { Textarea } from '@/components/ui/Input'
import Select, { SelectSearch, DatePicker } from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import { DATA_TYPES, FREQUENCIES } from '@/constants'

const EMPTY = {
  name: '', data_type: '', source_org: '', collector_name: '',
  collection_date: '', ref_period_start: '', ref_period_end: '',
  frequency: '', unit: '', license: 'CC BY 4.0',
  description: '', methodology: '', notes: '',
  sector_scope: [], geography_scope: [],
}

export default function DatasetCreateForm({ onSuccess }) {
  const create = useCreateDataset()
  const { data: sectors }  = useSectors({ page_size: 200 })
  const { data: geos }     = useGeographies({ page_size: 200 })
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  const sectorOptions  = (sectors?.results ?? []).map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` }))
  const geoOptions     = (geos?.results ?? []).map((g) => ({ value: g.id, label: `${g.name} (${g.level})` }))

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        ...form,
        sector_scope:    form.sector_scope.map((o) => o.value),
        geography_scope: form.geography_scope.map((o) => o.value),
      }
      // Clean empty optionals
      if (!payload.ref_period_start) delete payload.ref_period_start
      if (!payload.ref_period_end)   delete payload.ref_period_end
      if (!payload.frequency)        delete payload.frequency

      const result = await create.mutateAsync(payload)
      onSuccess?.(result.id)
    } catch (err) {
      const data = err?.response?.data
      if (typeof data === 'object') {
        const msgs = Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join('; ')
        setError(msgs)
      } else {
        setError('Failed to create dataset.')
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">
          {error}
        </div>
      )}

      <Input label="Dataset name *" value={form.name} onChange={(e) => set('name', e.target.value)} required />

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Data type *"
          options={DATA_TYPES}
          value={form.data_type}
          onChange={(opt) => set('data_type', opt?.value ?? '')}
          placeholder="Select type…"
        />
        <Input label="Source organisation *" value={form.source_org} onChange={(e) => set('source_org', e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Collector name" value={form.collector_name} onChange={(e) => set('collector_name', e.target.value)} />
        <DatePicker
          label="Collection date *"
          value={form.collection_date}
          onChange={(v) => set('collection_date', v)}
          isClearable
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <DatePicker
          label="Reference period start"
          value={form.ref_period_start}
          onChange={(v) => set('ref_period_start', v)}
          isClearable
        />
        <DatePicker
          label="Reference period end"
          value={form.ref_period_end}
          onChange={(v) => set('ref_period_end', v)}
          isClearable
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Frequency"
          options={FREQUENCIES}
          value={form.frequency}
          onChange={(opt) => set('frequency', opt?.value ?? '')}
          isClearable
          placeholder="Select frequency…"
        />
        <Input label="Unit" placeholder="e.g. GMD, %, persons" value={form.unit} onChange={(e) => set('unit', e.target.value)} />
      </div>

      <Textarea label="Description" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
      <Textarea label="Methodology" rows={2} value={form.methodology} onChange={(e) => set('methodology', e.target.value)} />
      <Textarea label="Notes" rows={1} value={form.notes} onChange={(e) => set('notes', e.target.value)} />

      <SelectSearch
        label="Sector scope"
        isMulti
        options={sectorOptions}
        value={form.sector_scope}
        onChange={(v) => set('sector_scope', v)}
        placeholder="Select sectors…"
      />
      <SelectSearch
        label="Geography scope"
        isMulti
        options={geoOptions}
        value={form.geography_scope}
        onChange={(v) => set('geography_scope', v)}
        placeholder="Select geographies…"
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={create.isPending}>Create Dataset</Button>
      </div>
    </form>
  )
}
