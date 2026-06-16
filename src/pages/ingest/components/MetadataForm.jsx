import Input, { Textarea } from '@/components/ui/Input'
import Select, { DatePicker } from '@/components/ui/Select'
import { FREQUENCIES } from '@/constants'

const COUNTRIES = [
  { value: 'gm', label: '🇬🇲 The Gambia' },
  { value: 'sn', label: '🇸🇳 Senegal' },
  { value: 'gh', label: '🇬🇭 Ghana' },
  { value: 'ng', label: '🇳🇬 Nigeria' },
  { value: 'ci', label: "🇨🇮 Côte d'Ivoire" },
  { value: 'ml', label: '🇲🇱 Mali' },
  { value: 'bf', label: '🇧🇫 Burkina Faso' },
  { value: 'gn', label: '🇬🇳 Guinea' },
  { value: 'gw', label: '🇬🇼 Guinea-Bissau' },
  { value: 'sl', label: '🇸🇱 Sierra Leone' },
  { value: 'lr', label: '🇱🇷 Liberia' },
  { value: 'bj', label: '🇧🇯 Benin' },
  { value: 'tg', label: '🇹🇬 Togo' },
  { value: 'cv', label: '🇨🇻 Cape Verde' },
  { value: 'ne', label: '🇳🇪 Niger' },
  { value: 'mr', label: '🇲🇷 Mauritania' },
]

const LICENSES = [
  { value: 'CC BY 4.0', label: 'CC BY 4.0 (Attribution)' },
  { value: 'CC BY-SA 4.0', label: 'CC BY-SA 4.0 (ShareAlike)' },
  { value: 'CC BY-NC 4.0', label: 'CC BY-NC 4.0 (Non-commercial)' },
  { value: 'CC0 1.0', label: 'CC0 1.0 (Public Domain)' },
  { value: 'Proprietary', label: 'Proprietary (restricted use)' },
]

export default function MetadataForm({ metadata, onChange, frequencyHint }) {
  function set(key, value) {
    onChange({ ...metadata, [key]: value })
  }

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Dataset name *"
          value={metadata.name}
          onChange={(e) => set('name', e.target.value)}
          required
          placeholder="e.g. Gambia Consumer Price Index 2024"
        />
        <Input
          label="Source organisation *"
          value={metadata.source_org}
          onChange={(e) => set('source_org', e.target.value)}
          required
          placeholder="e.g. GBoS, Ministry of Finance"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Collector / Contact name"
          value={metadata.collector_name}
          onChange={(e) => set('collector_name', e.target.value)}
          placeholder="Person who collected the data"
        />
        <DatePicker
          label="Collection date *"
          value={metadata.collection_date}
          onChange={(v) => set('collection_date', v)}
          isClearable
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <DatePicker
          label="Reference period start"
          value={metadata.ref_period_start}
          onChange={(v) => set('ref_period_start', v)}
          isClearable
        />
        <DatePicker
          label="Reference period end"
          value={metadata.ref_period_end}
          onChange={(v) => set('ref_period_end', v)}
          isClearable
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Select
          label="Frequency"
          options={FREQUENCIES}
          value={metadata.frequency}
          onChange={(opt) => set('frequency', opt?.value ?? '')}
          isClearable
          hint={frequencyHint}
          placeholder="Select…"
        />
        <Input
          label="Unit"
          value={metadata.unit}
          onChange={(e) => set('unit', e.target.value)}
          placeholder="e.g. GMD, %, persons"
        />
        <Select
          label="Country *"
          options={COUNTRIES}
          value={metadata.country}
          onChange={(opt) => set('country', opt?.value ?? '')}
          placeholder="Select country…"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Select
          label="License"
          options={LICENSES}
          value={metadata.license}
          onChange={(opt) => set('license', opt?.value ?? '')}
          placeholder="Select license…"
        />
        <Input
          label="Provenance / Reference ID"
          value={metadata.provenance_id}
          onChange={(e) => set('provenance_id', e.target.value)}
          placeholder="Unique ID for deduplication (auto-generated if blank)"
        />
      </div>

      <Textarea
        label="Description"
        rows={2}
        value={metadata.description}
        onChange={(e) => set('description', e.target.value)}
        placeholder="What this dataset covers, why it was collected…"
      />
      <Textarea
        label="Methodology"
        rows={2}
        value={metadata.methodology}
        onChange={(e) => set('methodology', e.target.value)}
        placeholder="How data was collected, sampling approach, known limitations…"
      />
      <Textarea
        label="Notes"
        rows={1}
        value={metadata.notes}
        onChange={(e) => set('notes', e.target.value)}
        placeholder="Anything else curators should know…"
      />
    </div>
  )
}
