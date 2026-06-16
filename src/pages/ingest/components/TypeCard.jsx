import { Check } from 'lucide-react'

export default function TypeCard({ config, value, selected, onSelect }) {
  const Icon = config.icon
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={[
        'relative text-left w-full rounded-xl border-2 p-5 transition-all cursor-pointer',
        'hover:border-accent/60 hover:bg-surface2',
        selected
          ? `border-accent bg-surface2 ring-2 ring-accent/30`
          : 'border-border bg-surface',
      ].join(' ')}
    >
      {selected && (
        <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
          <Check size={11} className="text-bg-base" />
        </span>
      )}
      <div className={`w-10 h-10 rounded-lg ${config.bgColor} flex items-center justify-center mb-3`}>
        <Icon size={20} className={config.color} />
      </div>
      <div className="font-semibold text-text mb-1">{config.label}</div>
      <p className="text-xs text-muted leading-relaxed mb-3">{config.description}</p>
      <ul className="space-y-1">
        {config.examples.map((ex) => (
          <li key={ex} className="text-xs text-muted flex gap-1.5">
            <span className={config.color}>•</span>
            {ex}
          </li>
        ))}
      </ul>
    </button>
  )
}
