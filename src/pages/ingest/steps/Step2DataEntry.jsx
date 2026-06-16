import { useState } from 'react'
import { ArrowLeft, ArrowRight, Upload, TableProperties } from 'lucide-react'
import Button from '@/components/ui/Button'
import { TYPE_CONFIG } from '../typeConfig'
import MetadataForm from '../components/MetadataForm'
import ColumnSchemaBuilder from '../components/ColumnSchemaBuilder'
import ManualDataGrid from '../components/ManualDataGrid'
import FileUploadZone from '../components/FileUploadZone'

const ENTRY_TABS = [
  { id: 'manual', label: 'Manual Entry', icon: TableProperties },
  { id: 'upload', label: 'Upload File', icon: Upload },
]

function SectionHeading({ title, hint }) {
  return (
    <div className="border-b border-border pb-3">
      <h3 className="text-sm font-semibold text-text">{title}</h3>
      {hint && <p className="text-xs text-muted mt-0.5">{hint}</p>}
    </div>
  )
}

export default function Step2DataEntry({
  selectedType,
  metadata, onMetadataChange,
  columns, onColumnsChange,
  rows, onRowsChange,
  onFileChange,
  onBack, onNext,
}) {
  const [entryMode, setEntryMode] = useState('manual')
  const typeConfig = TYPE_CONFIG[selectedType]

  function handleFileParsed(parsedColumns, parsedRows, file) {
    onColumnsChange(parsedColumns)
    onRowsChange(parsedRows)
    onFileChange?.(file ?? null)
  }

  function canProceed() {
    return (
      metadata.name.trim() &&
      metadata.source_org.trim() &&
      metadata.collection_date &&
      columns.length > 0
    )
  }

  return (
    <div className="space-y-8">
      {/* Type context banner */}
      {typeConfig && (
        <div className={`flex items-start gap-3 rounded-xl ${typeConfig.bgColor} border border-${typeConfig.borderColor}/30 px-4 py-3`}>
          <typeConfig.icon size={18} className={`${typeConfig.color} shrink-0 mt-0.5`} />
          <div>
            <span className={`text-xs font-bold ${typeConfig.color}`}>{typeConfig.label}</span>
            <p className="text-xs text-muted mt-0.5">{typeConfig.description}</p>
            {typeConfig.frequencyHint && (
              <p className="text-xs text-muted/70 mt-1 italic">{typeConfig.frequencyHint}</p>
            )}
          </div>
        </div>
      )}

      {/* 1. Dataset metadata */}
      <section className="space-y-4">
        <SectionHeading
          title="1. Dataset Details"
          hint="Describe where this data comes from and what it covers."
        />
        <MetadataForm
          metadata={metadata}
          onChange={onMetadataChange}
          frequencyHint={typeConfig?.frequencyHint}
        />
      </section>

      {/* 2. Data entry */}
      <section className="space-y-4">
        <SectionHeading
          title="2. Data"
          hint="Enter data manually row-by-row, or upload a CSV or Excel file."
        />

        {/* Entry mode tabs */}
        <div className="flex gap-1 p-1 bg-surface2 rounded-lg w-fit">
          {ENTRY_TABS.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEntryMode(tab.id)}
                className={[
                  'flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors',
                  entryMode === tab.id
                    ? 'bg-surface text-accent shadow-sm'
                    : 'text-muted hover:text-text',
                ].join(' ')}
              >
                <Icon size={13} />
                {tab.label}
              </button>
            )
          })}
        </div>

        {entryMode === 'manual' ? (
          <div className="space-y-6">
            {/* Column schema */}
            <div className="rounded-xl border border-border bg-surface p-4 space-y-4">
              <SectionHeading
                title="Columns"
                hint='Define the schema for your dataset. Use "Use suggested" to start with sensible defaults for this data type.'
              />
              <ColumnSchemaBuilder
                columns={columns}
                onChange={onColumnsChange}
                suggestedColumns={typeConfig?.suggestedColumns}
              />
            </div>

            {/* Row data */}
            <div className="rounded-xl border border-border bg-surface p-4 space-y-4">
              <SectionHeading
                title="Rows"
                hint="Enter your data row by row. All values are stored as text and converted on read."
              />
              <ManualDataGrid
                columns={columns}
                rows={rows}
                onChange={onRowsChange}
              />
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-surface p-4 space-y-6">
            <FileUploadZone onParsed={handleFileParsed} />

            {/* After parsing: show the auto-detected schema for review */}
            {columns.length > 0 && (
              <div className="space-y-4">
                <SectionHeading
                  title="Detected columns"
                  hint="Data types were inferred from your file. Review and adjust if needed."
                />
                <ColumnSchemaBuilder
                  columns={columns}
                  onChange={onColumnsChange}
                  suggestedColumns={[]}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <Button variant="ghost" onClick={onBack} leftIcon={<ArrowLeft size={15} />}>
          Back
        </Button>
        <div className="flex items-center gap-3">
          {!canProceed() && (
            <span className="text-xs text-muted">
              Fill in name, source org, date and at least one column to continue.
            </span>
          )}
          <Button
            onClick={onNext}
            disabled={!canProceed()}
            rightIcon={<ArrowRight size={15} />}
          >
            Next: Preview
          </Button>
        </div>
      </div>
    </div>
  )
}
