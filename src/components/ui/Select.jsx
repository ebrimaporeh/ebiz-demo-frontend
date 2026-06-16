import { createPortal } from 'react-dom'
import ReactSelect from 'react-select'
import ReactAsyncSelect from 'react-select/async'
import ReactDatePicker from 'react-datepicker'
import { parse, format, isValid } from 'date-fns'
import 'react-datepicker/dist/react-datepicker.css'

// Shared react-select props
const RS_SHARED = {
  classNamePrefix: 'rs',
  styles: { menuPortal: (base) => ({ ...base, zIndex: 9999 }) },
  menuPortalTarget: typeof document !== 'undefined' ? document.body : null,
}

// Resolve a string value (or array of strings) to react-select option objects
function resolveValue(value, options, isMulti) {
  if (value == null || value === '') return isMulti ? [] : null
  if (isMulti) {
    const arr = Array.isArray(value) ? value : [value]
    return arr.map((v) =>
      typeof v === 'string' ? (options?.find((o) => o.value === v) ?? { value: v, label: v }) : v,
    )
  }
  if (typeof value === 'string') return options?.find((o) => o.value === value) ?? null
  return value
}

function Wrapper({ label, error, hint, wrapperClassName, children }) {
  return (
    <div className={['flex flex-col gap-1', wrapperClassName].filter(Boolean).join(' ')}>
      {label && (
        <label className="text-xs font-medium text-muted uppercase tracking-wide">{label}</label>
      )}
      {children}
      {error && <p className="text-xs text-danger">{error}</p>}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

// ── Select ─────────────────────────────────────────────────────────────────────
// Static options, no search (isSearchable=false by default).
// value can be a string (auto-resolved) or a full option object.
// onChange receives the option object (or null when cleared).

export default function Select({
  label, error, hint, wrapperClassName = '',
  options = [], value, onChange,
  placeholder = 'Select…', isMulti = false, isClearable = false,
  className = '', ...props
}) {
  const resolved = resolveValue(value, options, isMulti)
  return (
    <Wrapper label={label} error={error} hint={hint} wrapperClassName={wrapperClassName}>
      <ReactSelect
        {...RS_SHARED}
        isSearchable={false}
        isClearable={isClearable}
        isMulti={isMulti}
        options={options}
        value={resolved}
        onChange={onChange}
        placeholder={placeholder}
        className={className}
        {...props}
      />
    </Wrapper>
  )
}

// ── SelectSearch ───────────────────────────────────────────────────────────────
// Static options with search. Use for fields where the user can type to filter.

export function SelectSearch({
  label, error, hint, wrapperClassName = '',
  options = [], value, onChange,
  placeholder = 'Search…', isMulti = false, isClearable = false,
  className = '', ...props
}) {
  const resolved = resolveValue(value, options, isMulti)
  return (
    <Wrapper label={label} error={error} hint={hint} wrapperClassName={wrapperClassName}>
      <ReactSelect
        {...RS_SHARED}
        isSearchable
        isClearable={isClearable}
        isMulti={isMulti}
        options={options}
        value={resolved}
        onChange={onChange}
        placeholder={placeholder}
        className={className}
        {...props}
      />
    </Wrapper>
  )
}

// ── AsyncSelect ────────────────────────────────────────────────────────────────
// Async API-driven search. Pass a loadOptions(inputValue) async function.

export function AsyncSelect({
  label, error, hint, wrapperClassName = '',
  value, onChange, loadOptions,
  placeholder = 'Type to search…', isMulti = false, isClearable = false,
  className = '', ...props
}) {
  return (
    <Wrapper label={label} error={error} hint={hint} wrapperClassName={wrapperClassName}>
      <ReactAsyncSelect
        {...RS_SHARED}
        isSearchable
        isClearable={isClearable}
        isMulti={isMulti}
        value={value ?? (isMulti ? [] : null)}
        onChange={onChange}
        loadOptions={loadOptions}
        placeholder={placeholder}
        className={className}
        {...props}
      />
    </Wrapper>
  )
}

// ── DatePicker ─────────────────────────────────────────────────────────────────
// Calendar + type-in date input.
// value: 'YYYY-MM-DD' string (or empty string / null)
// onChange: called with 'YYYY-MM-DD' string, or '' when cleared

export function DatePicker({
  label, error, hint, wrapperClassName = '',
  value, onChange, placeholder = 'dd/mm/yyyy',
  isClearable = false, minDate, maxDate, ...props
}) {
  const parsed = value ? parse(value, 'yyyy-MM-dd', new Date()) : null
  const dateValue = parsed && isValid(parsed) ? parsed : null

  function handleChange(date) {
    onChange?.(date ? format(date, 'yyyy-MM-dd') : '')
  }

  return (
    <Wrapper label={label} error={error} hint={hint} wrapperClassName={wrapperClassName}>
      <ReactDatePicker
        selected={dateValue}
        onChange={handleChange}
        dateFormat="dd/MM/yyyy"
        placeholderText={placeholder}
        isClearable={isClearable}
        minDate={minDate}
        maxDate={maxDate}
        showPopperArrow={false}
        popperContainer={({ children }) => createPortal(children, document.body)}
        className={[
          'w-full h-9 rounded-md border bg-surface text-text text-sm px-3',
          'focus:outline-none transition-colors placeholder:text-muted',
          error ? 'border-danger' : 'border-border focus:border-border2',
        ].join(' ')}
        wrapperClassName="w-full"
        {...props}
      />
    </Wrapper>
  )
}

// ── NativeSelect (deprecated) ──────────────────────────────────────────────────
// Kept for backward compatibility. Prefer Select for new code.

export function NativeSelect({
  label, error, hint, options = [], placeholder = 'Select…',
  wrapperClassName = '', className = '', ...props
}) {
  return (
    <div className={['flex flex-col gap-1', wrapperClassName].filter(Boolean).join(' ')}>
      {label && (
        <label className="text-xs font-medium text-muted uppercase tracking-wide">{label}</label>
      )}
      <select
        className={[
          'w-full h-9 rounded-md border bg-surface text-text text-sm px-3',
          'focus:outline-none focus:border-border2 transition-colors appearance-none',
          error ? 'border-danger' : 'border-border',
          className,
        ].join(' ')}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-danger">{error}</p>}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}
