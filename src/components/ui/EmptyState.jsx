import { Inbox } from 'lucide-react'

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center gap-3 py-16 px-6 text-center',
        className,
      ].join(' ')}
    >
      <div className="p-4 rounded-full bg-surface2 border border-border">
        <Icon size={28} className="text-muted" />
      </div>
      <div>
        <p className="text-sm font-medium text-text">{title}</p>
        {description && (
          <p className="text-xs text-muted mt-1 max-w-xs">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
