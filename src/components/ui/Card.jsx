export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={[
        'bg-surface rounded-lg border border-border p-5',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className = '', children }) {
  return (
    <div className={['flex items-center justify-between mb-4', className].join(' ')}>
      {children}
    </div>
  )
}

export function CardTitle({ className = '', children }) {
  return (
    <h3 className={['text-sm font-semibold text-text', className].join(' ')}>
      {children}
    </h3>
  )
}
