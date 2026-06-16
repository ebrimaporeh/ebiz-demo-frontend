import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'
import Button from '@/components/ui/Button'
import LayerBadge from '@/components/common/LayerBadge'
import DataPreviewTable from '../components/DataPreviewTable'
import { TYPE_CONFIG } from '../typeConfig'
import { datasetsApi } from '@/api/datasets.api'
import { ROUTES } from '@/constants'

function MetaSummaryRow({ label, value }) {
  if (!value) return null
  return (
    <div className="flex gap-3 text-xs">
      <span className="text-muted w-36 shrink-0">{label}</span>
      <span className="text-text font-medium">{String(value)}</span>
    </div>
  )
}

const COUNTRY_LABELS = {
  gm: 'The Gambia', sn: 'Senegal', gh: 'Ghana', ng: 'Nigeria',
  ci: "Côte d'Ivoire", ml: 'Mali', bf: 'Burkina Faso', gn: 'Guinea',
  gw: 'Guinea-Bissau', sl: 'Sierra Leone', lr: 'Liberia', bj: 'Benin',
  tg: 'Togo', cv: 'Cape Verde', ne: 'Niger', mr: 'Mauritania',
}

export default function Step3Preview({
  selectedType,
  metadata,
  columns,
  rows,
  uploadedFile,
  onBack,
}) {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const typeConfig = TYPE_CONFIG[selectedType]

  async function handleSubmit() {
    setIsSubmitting(true)
    setError('')

    try {
      // 1. Create dataset record (metadata only — fast)
      const provenance_id =
        metadata.provenance_id?.trim() ||
        `${selectedType}_${metadata.name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`

      const dataset = await datasetsApi.create({
        name:             metadata.name,
        data_type:        selectedType,
        source_org:       metadata.source_org,
        collector_name:   metadata.collector_name   || undefined,
        collection_date:  metadata.collection_date,
        ref_period_start: metadata.ref_period_start || undefined,
        ref_period_end:   metadata.ref_period_end   || undefined,
        frequency:        metadata.frequency        || undefined,
        unit:             metadata.unit             || undefined,
        description:      metadata.description      || undefined,
        methodology:      metadata.methodology      || undefined,
        notes:            metadata.notes            || undefined,
        country:          metadata.country          || 'gm',
        license:          metadata.license          || 'CC BY 4.0',
        provenance_id,
      })

      // 2. Submit to background ingestion task
      //    Columns from the wizard are passed as JSON so the task uses the
      //    user-edited schema instead of auto-detecting from the file.
      const fd = new FormData()
      fd.append('columns_schema', JSON.stringify(columns))

      if (uploadedFile) {
        fd.append('file', uploadedFile, uploadedFile.name)
        fd.append('kind', 'raw')
      }

      const { job_id } = await datasetsApi.submitIngestion(dataset.id, fd)

      // 3. Navigate to dataset detail — the IngestionStatusCard will render
      //    immediately because ?pending_job is set, showing the live progress.
      navigate({ to: ROUTES.DATASET_DETAIL(dataset.id), search: { pending_job: job_id } })
    } catch (err) {
      const data = err?.response?.data
      if (typeof data === 'object' && !Array.isArray(data)) {
        const msgs = Object.entries(data)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`)
          .join('; ')
        setError(msgs)
      } else {
        setError(err.message ?? 'Submission failed. Please try again.')
      }
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">Review before submitting</h2>
        <p className="text-sm text-muted mt-1">
          Check your dataset details and data below. Once submitted, columns, rows and the
          source file are processed in the background — you&apos;ll see a live report on the
          next screen.
        </p>
      </div>

      {/* Summary card */}
      <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-text">{metadata.name || '—'}</h3>
            <p className="text-xs text-muted mt-0.5">{metadata.source_org}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {typeConfig && (
              <span className={`flex items-center gap-1.5 text-xs font-semibold ${typeConfig.color} bg-surface2 px-2 py-1 rounded-md`}>
                <typeConfig.icon size={12} />
                {typeConfig.label}
              </span>
            )}
            <LayerBadge layer="bronze" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-1.5 border-t border-border pt-4">
          <MetaSummaryRow label="Collection date" value={metadata.collection_date} />
          <MetaSummaryRow label="Country"         value={COUNTRY_LABELS[metadata.country] ?? metadata.country} />
          <MetaSummaryRow label="Ref. period" value={
            metadata.ref_period_start || metadata.ref_period_end
              ? `${metadata.ref_period_start ?? '—'} → ${metadata.ref_period_end ?? '—'}`
              : null
          } />
          <MetaSummaryRow label="Frequency"   value={metadata.frequency} />
          <MetaSummaryRow label="Unit"        value={metadata.unit} />
          <MetaSummaryRow label="License"     value={metadata.license} />
          <MetaSummaryRow label="Columns"     value={`${columns.length} defined`} />
          <MetaSummaryRow label="Rows"        value={rows.length > 0 ? `${rows.length} to ingest` : 'None (schema only)'} />
          <MetaSummaryRow label="Source file" value={uploadedFile ? uploadedFile.name : null} />
        </div>

        {metadata.description && (
          <div className="border-t border-border pt-3">
            <p className="text-xs text-muted leading-relaxed">{metadata.description}</p>
          </div>
        )}
      </div>

      {/* Data preview */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-text">Data preview</h3>
        <DataPreviewTable columns={columns} rows={rows} />
      </div>

      {/* Background processing note */}
      <div className="flex items-start gap-2 rounded-lg bg-accent/10 border border-accent/20 px-4 py-3 text-accent text-xs">
        <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
        <span>
          Columns, rows and the source file are created in the background after you submit.
          You&apos;ll see a live progress report on the dataset page.
        </span>
      </div>

      {rows.length === 0 && !uploadedFile && (
        <div className="flex items-start gap-2 rounded-lg bg-warning/10 border border-warning/30 px-4 py-3 text-warning text-xs">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>
            No file or rows — the dataset will be created with the column schema only.
            You can upload data from the dataset detail page.
          </span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-danger/10 border border-danger/30 px-4 py-3 text-danger text-xs">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-border">
        <Button
          variant="ghost"
          onClick={onBack}
          disabled={isSubmitting}
          leftIcon={<ArrowLeft size={15} />}
        >
          Back
        </Button>
        <Button
          onClick={handleSubmit}
          loading={isSubmitting}
          leftIcon={!isSubmitting ? <CheckCircle2 size={15} /> : undefined}
        >
          {isSubmitting ? 'Submitting…' : 'Submit to Bronze'}
        </Button>
      </div>
    </div>
  )
}
