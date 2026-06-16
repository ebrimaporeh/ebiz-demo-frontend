import { useState } from 'react'
import StepIndicator from './components/StepIndicator'
import Step1TypeSelect from './steps/Step1TypeSelect'
import Step2DataEntry from './steps/Step2DataEntry'
import Step3Preview from './steps/Step3Preview'

const EMPTY_METADATA = {
  name: '',
  source_org: '',
  collector_name: '',
  collection_date: '',
  ref_period_start: '',
  ref_period_end: '',
  frequency: '',
  unit: '',
  description: '',
  methodology: '',
  notes: '',
  country: 'gm',
  license: 'CC BY 4.0',
  provenance_id: '',
}

export default function IngestPage() {
  const [step, setStep] = useState(1)
  const [selectedType, setSelectedType] = useState(null)
  const [metadata, setMetadata] = useState(EMPTY_METADATA)
  const [columns, setColumns] = useState([])
  const [rows, setRows] = useState([])
  const [uploadedFile, setUploadedFile] = useState(null)

  function handleTypeSelect(type) {
    setSelectedType(type)
    // Clear column/row/file data when changing type so suggested cols aren't stale
    if (type !== selectedType) {
      setColumns([])
      setRows([])
      setUploadedFile(null)
    }
  }

  function goToStep(n) {
    setStep(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-text font-heading">Ingest Dataset</h1>
        <p className="text-sm text-muted mt-1">
          Add a new dataset to the Bronze pipeline in three steps.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex justify-center">
        <StepIndicator current={step} />
      </div>

      {/* Step content */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        {step === 1 && (
          <Step1TypeSelect
            selectedType={selectedType}
            onSelect={handleTypeSelect}
            onNext={() => goToStep(2)}
          />
        )}

        {step === 2 && (
          <Step2DataEntry
            selectedType={selectedType}
            metadata={metadata}
            onMetadataChange={setMetadata}
            columns={columns}
            onColumnsChange={setColumns}
            rows={rows}
            onRowsChange={setRows}
            onFileChange={setUploadedFile}
            onBack={() => goToStep(1)}
            onNext={() => goToStep(3)}
          />
        )}

        {step === 3 && (
          <Step3Preview
            selectedType={selectedType}
            metadata={metadata}
            columns={columns}
            rows={rows}
            uploadedFile={uploadedFile}
            onBack={() => goToStep(2)}
          />
        )}
      </div>
    </div>
  )
}
