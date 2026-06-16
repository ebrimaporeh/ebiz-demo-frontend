import { useState, useRef } from 'react'
import { Upload, FileText, X, AlertCircle, CheckCircle2 } from 'lucide-react'
import { nanoid } from 'nanoid'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import Button from '@/components/ui/Button'

function labelToKey(label) {
  return String(label)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'col'
}

function deriveDataType(values) {
  const sample = values.filter(Boolean).slice(0, 20)
  if (sample.length === 0) return 'text'
  const allNum = sample.every((v) => !isNaN(Number(v)) && v.trim() !== '')
  if (allNum) return 'number'
  const dateRe = /^\d{4}-\d{2}-\d{2}$|^\d{2}[\/\-]\d{2}[\/\-]\d{4}$/
  const allDate = sample.every((v) => dateRe.test(String(v).trim()))
  if (allDate) return 'date'
  const boolVals = new Set(['true', 'false', 'yes', 'no', '1', '0'])
  const allBool = sample.every((v) => boolVals.has(String(v).toLowerCase().trim()))
  if (allBool) return 'boolean'
  const pctRe = /^\d+(\.\d+)?%$/
  const allPct = sample.every((v) => pctRe.test(String(v).trim()))
  if (allPct) return 'percentage'
  return 'text'
}

function parseRawData(headers, dataRows) {
  const columns = headers.map((h, i) => ({
    id: nanoid(6),
    key: labelToKey(h) || `col_${i + 1}`,
    label: String(h).trim() || `Column ${i + 1}`,
    data_type: deriveDataType(dataRows.map((r) => r[i] ?? '')),
    required: false,
    order: i,
    _keyEdited: true,
  }))

  const rows = dataRows
    .filter((r) => r.some((v) => v !== null && v !== undefined && v !== ''))
    .map((r) => {
      const obj = { _id: nanoid(6) }
      columns.forEach((col, i) => {
        obj[col.key] = r[i] != null ? String(r[i]) : ''
      })
      return obj
    })

  return { columns, rows }
}

function parseCSV(text) {
  const result = Papa.parse(text.trim(), {
    skipEmptyLines: true,
    dynamicTyping: false,
  })
  if (result.errors.length && !result.data.length) {
    throw new Error(result.errors[0]?.message ?? 'CSV parse failed')
  }
  const [headers, ...dataRows] = result.data
  if (!headers?.length) throw new Error('No headers found in CSV')
  return parseRawData(headers, dataRows)
}

function parseExcel(buffer) {
  const wb = XLSX.read(buffer, { type: 'array' })
  const ws = wb.Sheets[wb.SheetNames[0]]
  const data = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
  const [headers, ...dataRows] = data.filter((r) => r.some((v) => v !== ''))
  if (!headers?.length) throw new Error('No headers found in Excel file')
  return parseRawData(headers, dataRows)
}

export default function FileUploadZone({ onParsed }) {
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState(null) // null | 'parsing' | 'success' | 'error'
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null) // { columnCount, rowCount }
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  async function processFile(f) {
    setFile(f)
    setStatus('parsing')
    setError('')
    setSummary(null)

    try {
      let parsed
      const ext = f.name.split('.').pop().toLowerCase()

      if (ext === 'csv' || f.type === 'text/csv') {
        const text = await f.text()
        parsed = parseCSV(text)
      } else if (['xlsx', 'xls', 'ods'].includes(ext)) {
        const buf = await f.arrayBuffer()
        parsed = parseExcel(new Uint8Array(buf))
      } else {
        throw new Error('Unsupported file type. Please upload a CSV or Excel (.xlsx, .xls) file.')
      }

      setSummary({ columnCount: parsed.columns.length, rowCount: parsed.rows.length })
      setStatus('success')
      onParsed(parsed.columns, parsed.rows, f)
    } catch (err) {
      setStatus('error')
      setError(err.message)
    }
  }

  function handleFiles(files) {
    const f = files?.[0]
    if (f) processFile(f)
  }

  function clear() {
    setFile(null)
    setStatus(null)
    setError('')
    setSummary(null)
    if (inputRef.current) inputRef.current.value = ''
    onParsed([], [], null)
  }

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files) }}
        onClick={() => !file && inputRef.current?.click()}
        className={[
          'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 transition-all',
          file ? 'cursor-default' : 'cursor-pointer hover:border-accent/60 hover:bg-surface2/60',
          dragging ? 'border-accent bg-accent/5 scale-[1.01]' : 'border-border bg-surface',
        ].join(' ')}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.ods"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {!file ? (
          <>
            <div className="w-14 h-14 rounded-full bg-surface2 flex items-center justify-center">
              <Upload size={24} className="text-muted" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-text">Drop your file here, or click to browse</p>
              <p className="text-xs text-muted mt-1">Supports CSV, Excel (.xlsx, .xls)</p>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="w-10 h-10 rounded-lg bg-surface2 flex items-center justify-center shrink-0">
              <FileText size={18} className="text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text truncate">{file.name}</p>
              <p className="text-xs text-muted">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); clear() }}
              className="w-7 h-7 flex items-center justify-center rounded text-muted hover:text-danger hover:bg-danger/10 transition-colors shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Status feedback */}
      {status === 'parsing' && (
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="inline-block w-3 h-3 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          Parsing file…
        </div>
      )}

      {status === 'success' && summary && (
        <div className="flex items-center gap-2 rounded-lg bg-success/10 border border-success/30 px-4 py-3 text-success text-xs">
          <CheckCircle2 size={14} className="shrink-0" />
          <span>
            Parsed successfully — <strong>{summary.columnCount}</strong> columns and{' '}
            <strong>{summary.rowCount}</strong> data rows detected. Column types were inferred automatically — review them below.
          </span>
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-2 rounded-lg bg-danger/10 border border-danger/30 px-4 py-3 text-danger text-xs">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="text-xs text-muted space-y-1">
        <p>Tips for clean import:</p>
        <ul className="list-disc list-inside space-y-0.5 ml-2">
          <li>First row must be column headers</li>
          <li>Dates should be in YYYY-MM-DD format</li>
          <li>Numbers should not include currency symbols</li>
          <li>Empty cells are allowed — they will be stored as blank</li>
        </ul>
      </div>
    </div>
  )
}
