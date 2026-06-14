import { Check } from 'lucide-react'

const STEPS = [
  { key: 'bronze', label: 'Bronze' },
  { key: 'silver', label: 'Silver' },
  { key: 'gold',   label: 'Gold' },
]

const COLORS = {
  bronze: { done: '#fbbf24', active: '#f59e0b' },
  silver: { done: '#cbd5e1', active: '#94a3b8' },
  gold:   { done: '#fcd34d', active: '#fbbf24' },
}

export default function PipelineStatusBar({ currentLayer }) {
  const currentIdx = STEPS.findIndex((s) => s.key === currentLayer)

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, idx) => {
        const done = idx < currentIdx
        const active = idx === currentIdx
        const future = idx > currentIdx
        const c = COLORS[step.key]

        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={[
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all',
                  done   ? 'border-success bg-success/20 text-success' :
                  active ? `border-current` :
                           'border-border bg-surface text-muted',
                ].join(' ')}
                style={active ? { borderColor: c.active, color: c.active, background: `${c.active}20` } : {}}
              >
                {done ? <Check size={12} /> : idx + 1}
              </div>
              <span
                className={[
                  'text-[10px] font-medium',
                  done || active ? '' : 'text-muted',
                ].join(' ')}
                style={active ? { color: c.active } : done ? { color: '#10b981' } : {}}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={[
                  'w-12 h-0.5 mx-1 -mt-4 transition-colors',
                  idx < currentIdx ? 'bg-success/40' : 'bg-border',
                ].join(' ')}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
