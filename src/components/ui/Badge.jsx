const VARIANTS = {
  default: 'bg-surface2 text-muted border border-border',
  primary: 'bg-accent/15 text-accent border border-accent/30',
  success: 'bg-success/15 text-success border border-success/30',
  warning: 'bg-warning/15 text-warning border border-warning/30',
  danger:  'bg-danger/15 text-danger border border-danger/30',
  info:    'bg-info/15 text-info border border-info/30',
  bronze:  'bg-bronze-bg text-bronze-text border border-bronze-ring/40',
  silver:  'bg-silver-bg text-silver-text border border-silver-ring/40',
  gold:    'bg-gold-bg text-gold-text border border-gold-ring/40',
}

const SIZES = {
  xs: 'text-[10px] px-1.5 py-0.5',
  sm: 'text-xs px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
}

export default function Badge({
  variant = 'default',
  size = 'sm',
  className = '',
  children,
}) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap',
        VARIANTS[variant] ?? VARIANTS.default,
        SIZES[size] ?? SIZES.sm,
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}
