import { formatRelative } from '@/utils/format'
import UserAvatar from './UserAvatar'

const ACTION_COLORS = {
  dataset_created:   'bg-info/20 text-info',
  record_promoted:   'bg-gold-bg text-gold-text',
  validation_run:    'bg-warning/20 text-warning',
  dataset_published: 'bg-success/20 text-success',
  dataset_archived:  'bg-muted/20 text-muted',
  user_login:        'bg-surface2 text-muted',
}

export default function AuditFeed({ entries = [], loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-start gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-surface2 shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-surface2 rounded w-3/4" />
              <div className="h-2.5 bg-surface2 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!entries.length) {
    return <p className="text-xs text-muted py-4 text-center">No activity yet.</p>
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div key={entry.id} className="flex items-start gap-3">
          <UserAvatar
            user={{ name: entry.actor_name || entry.actor_role, avatar_url: null }}
            size={28}
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-text leading-snug">
              <span className="font-medium">{entry.actor_name || entry.actor_role}</span>{' '}
              <span
                className={[
                  'inline-block px-1.5 py-0.5 rounded text-[10px] font-medium',
                  ACTION_COLORS[entry.action] ?? 'bg-surface2 text-muted',
                ].join(' ')}
              >
                {entry.action.replace(/_/g, ' ')}
              </span>{' '}
              <span className="text-muted">{entry.entity_name}</span>
            </p>
            <p className="text-[10px] text-muted mt-0.5">
              {formatRelative(entry.timestamp)}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
