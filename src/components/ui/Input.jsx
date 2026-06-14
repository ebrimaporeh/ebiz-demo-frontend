import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightElement,
    className = '',
    wrapperClassName = '',
    ...props
  },
  ref,
) {
  return (
    <div className={['flex flex-col gap-1', wrapperClassName].join(' ')}>
      {label && (
        <label className="text-xs font-medium text-muted uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={[
            'w-full h-9 rounded-md border bg-surface text-text text-sm',
            'px-3 placeholder:text-muted',
            'focus:outline-none focus:border-border2 transition-colors',
            error ? 'border-danger' : 'border-border',
            leftIcon ? 'pl-9' : '',
            rightElement ? 'pr-9' : '',
            className,
          ].join(' ')}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
            {rightElement}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
})

export function Textarea({
  label,
  error,
  hint,
  className = '',
  wrapperClassName = '',
  rows = 3,
  ...props
}) {
  return (
    <div className={['flex flex-col gap-1', wrapperClassName].join(' ')}>
      {label && (
        <label className="text-xs font-medium text-muted uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        className={[
          'w-full rounded-md border bg-surface text-text text-sm',
          'px-3 py-2 placeholder:text-muted resize-none',
          'focus:outline-none focus:border-border2 transition-colors',
          error ? 'border-danger' : 'border-border',
          className,
        ].join(' ')}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

export default Input
