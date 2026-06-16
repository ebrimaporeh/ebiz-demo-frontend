import { Download, Key, CreditCard, RefreshCw, CheckCircle, Clock } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

const KIND_META = {
  free:         { icon: Download,    color: 'success', cta: 'Download Free',      ctaVariant: 'primary' },
  one_time:     { icon: CreditCard,  color: 'info',    cta: 'Purchase Access',    ctaVariant: 'primary' },
  subscription: { icon: RefreshCw,   color: 'accent',  cta: 'Subscribe',          ctaVariant: 'primary' },
  api:          { icon: Key,         color: 'warning', cta: 'Request API Access', ctaVariant: 'secondary' },
}

function PriceDisplay({ plan }) {
  if (plan.kind === 'free') return <span className="text-2xl font-bold text-success">Free</span>
  if (!plan.price) return <span className="text-sm text-muted">Contact for pricing</span>
  const interval = plan.interval ? `/${plan.interval === 'monthly' ? 'mo' : 'yr'}` : ''
  return (
    <div className="flex items-baseline gap-1">
      <span className="text-xs text-muted">{plan.currency}</span>
      <span className="text-2xl font-bold text-text">{Number(plan.price).toLocaleString()}</span>
      {interval && <span className="text-xs text-muted">{interval}</span>}
    </div>
  )
}

export default function AccessPlanCard({ plan, onSelect, userGrant, isLoading }) {
  const meta = KIND_META[plan.kind] ?? KIND_META.one_time
  const Icon = meta.icon

  const isActive  = userGrant?.status === 'active'
  const isPending = userGrant?.status === 'pending'

  return (
    <div className={[
      'rounded-xl border p-5 flex flex-col gap-4 transition-shadow hover:shadow-md',
      isActive ? 'border-success/40 bg-success/5' : 'border-border bg-surface',
    ].join(' ')}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-md bg-${meta.color}/10`}>
            <Icon size={14} className={`text-${meta.color}`} />
          </div>
          <Badge variant={meta.color} size="xs">{plan.label}</Badge>
        </div>
        {isActive && (
          <div className="flex items-center gap-1 text-xs text-success">
            <CheckCircle size={12} />
            Active
          </div>
        )}
        {isPending && (
          <div className="flex items-center gap-1 text-xs text-warning">
            <Clock size={12} />
            Pending
          </div>
        )}
      </div>

      <PriceDisplay plan={plan} />

      {plan.description && (
        <p className="text-xs text-muted leading-relaxed">{plan.description}</p>
      )}

      <ul className="space-y-1 text-xs text-muted">
        {plan.download_limit != null && (
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-muted/40 shrink-0" />
            Up to {plan.download_limit.toLocaleString()} downloads
          </li>
        )}
        {plan.download_limit == null && plan.kind !== 'api' && (
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-muted/40 shrink-0" />
            Unlimited downloads
          </li>
        )}
        {plan.api_rate_limit != null && (
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-muted/40 shrink-0" />
            {plan.api_rate_limit.toLocaleString()} API calls / day
          </li>
        )}
        {plan.api_rate_limit == null && plan.kind === 'api' && (
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-muted/40 shrink-0" />
            Unlimited API calls
          </li>
        )}
        {plan.interval && (
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-muted/40 shrink-0" />
            Billed {plan.interval}
          </li>
        )}
      </ul>

      {isActive ? (
        <Button variant="secondary" size="sm" leftIcon={<CheckCircle size={13} />} disabled>
          Access granted
        </Button>
      ) : isPending ? (
        <Button variant="ghost" size="sm" leftIcon={<Clock size={13} />} disabled>
          Under review
        </Button>
      ) : (
        <Button
          variant={meta.ctaVariant}
          size="sm"
          leftIcon={<Icon size={13} />}
          loading={isLoading}
          onClick={() => onSelect(plan)}
        >
          {meta.cta}
        </Button>
      )}
    </div>
  )
}
