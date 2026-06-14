import ReactSelect from 'react-select'

export default function Select({
  label,
  error,
  hint,
  wrapperClassName = '',
  className = '',
  ...props
}) {
  return (
    <div className={['flex flex-col gap-1', wrapperClassName].join(' ')}>
      {label && (
        <label className="text-xs font-medium text-muted uppercase tracking-wide">
          {label}
        </label>
      )}
      <ReactSelect
        classNamePrefix="rs"
        className={className}
        styles={{
          control: (base) => ({ ...base }),
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        }}
        menuPortalTarget={document.body}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

export function NativeSelect({
  label,
  error,
  hint,
  options = [],
  placeholder = 'Select…',
  wrapperClassName = '',
  className = '',
  ...props
}) {
  return (
    <div className={['flex flex-col gap-1', wrapperClassName].join(' ')}>
      {label && (
        <label className="text-xs font-medium text-muted uppercase tracking-wide">
          {label}
        </label>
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
