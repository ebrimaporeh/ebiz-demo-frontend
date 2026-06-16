import { Check } from 'lucide-react'

const STEPS = [
  { n: 1, label: 'Data Type' },
  { n: 2, label: 'Enter Data' },
  { n: 3, label: 'Preview & Submit' },
]

export default function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((s, i) => {
        const done = current > s.n
        const active = current === s.n
        return (
          <div key={s.n} className="flex items-center">
            {/* Circle */}
            <div className="flex flex-col items-center">
              <div
                className={[
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors border-2',
                  done ? 'bg-success border-success text-bg-base'
                    : active ? 'bg-accent border-accent text-bg-base'
                    : 'bg-surface2 border-border text-muted',
                ].join(' ')}
              >
                {done ? <Check size={14} /> : s.n}
              </div>
              <span
                className={[
                  'text-xs mt-1 whitespace-nowrap',
                  active ? 'text-accent font-semibold' : done ? 'text-success' : 'text-muted',
                ].join(' ')}
              >
                {s.label}
              </span>
            </div>
            {/* Connector */}
            {i < STEPS.length - 1 && (
              <div
                className={[
                  'h-0.5 w-16 sm:w-24 mx-2 mb-5 transition-colors',
                  done ? 'bg-success' : 'bg-border',
                ].join(' ')}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
