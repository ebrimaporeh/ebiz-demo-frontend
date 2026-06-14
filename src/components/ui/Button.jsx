import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:   'bg-accent text-bg-base hover:bg-accent2 font-medium',
  secondary: 'bg-surface2 text-text hover:bg-border2 border border-border',
  ghost:     'bg-transparent text-text hover:bg-surface2',
  danger:    'bg-danger/10 text-danger hover:bg-danger/20 border border-danger/30',
  success:   'bg-success/10 text-success hover:bg-success/20 border border-success/30',
}

const SIZES = {
  xs:  'h-7 px-2 text-xs gap-1',
  sm:  'h-8 px-3 text-sm gap-1.5',
  md:  'h-9 px-4 text-sm gap-2',
  lg:  'h-10 px-5 text-sm gap-2',
  xl:  'h-11 px-6 text-base gap-2',
}

const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    className = '',
    children,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={[
        'inline-flex items-center justify-center rounded-md transition-colors cursor-pointer',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
        VARIANTS[variant] ?? VARIANTS.primary,
        SIZES[size] ?? SIZES.md,
        className,
      ].join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 size={14} className="animate-spin shrink-0" />
      ) : leftIcon ? (
        <span className="shrink-0">{leftIcon}</span>
      ) : null}
      {children}
      {rightIcon && !loading && (
        <span className="shrink-0">{rightIcon}</span>
      )}
    </button>
  )
})

export default Button
