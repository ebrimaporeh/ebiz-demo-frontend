import { Link } from '@tanstack/react-router'
import { GitMerge, CheckCircle, Clock, XCircle } from 'lucide-react'
import { useValidationRuns, usePromotionRequests } from '@/hooks/usePipeline'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import LayerBadge from '@/components/common/LayerBadge'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'
import { PERMS } from '@/constants'
import { formatRelative } from '@/utils/format'

function StatusBadge({ status }) {
  const cfg = {
    passed:   { variant: 'success', icon: <CheckCircle size={10} /> },
    failed:   { variant: 'danger',  icon: <XCircle size={10} /> },
    pending:  { variant: 'warning', icon: <Clock size={10} /> },
    approved: { variant: 'success', icon: <CheckCircle size={10} /> },
    rejected: { variant: 'danger',  icon: <XCircle size={10} /> },
  }[status] ?? { variant: 'default', icon: null }

  return (
    <Badge variant={cfg.variant} size="xs">
      {cfg.icon} {status}
    </Badge>
  )
}

export default function PipelinePage() {
  const { hasPermission } = useAuth()
  const { data: runs, isLoading: runsLoading }   = useValidationRuns({ page_size: 10 })
  const { data: promos, isLoading: promosLoading } = usePromotionRequests({ page_size: 10 })

  const pendingPromos = promos?.results?.filter((p) => p.status === 'pending') ?? []
  const recentRuns    = runs?.results ?? []

  return (
    <div className="p-8 max-w-screen-xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl text-text">Pipeline</h1>
        <p className="text-sm text-muted mt-0.5">Validation runs and promotion requests</p>
      </div>

      {/* Quick nav */}
      <div className="grid grid-cols-2 gap-4">
        {hasPermission(PERMS.VALIDATE_SILVER) && (
          <Link to="/pipeline/runs">
            <Card className="hover:border-border2 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-info/10 text-info">
                  <GitMerge size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text group-hover:text-accent transition-colors">
                    Validation Runs
                  </p>
                  <p className="text-xs text-muted">{runs?.count ?? 0} total</p>
                </div>
              </div>
            </Card>
          </Link>
        )}
        {(hasPermission(PERMS.VALIDATE_SILVER) || hasPermission(PERMS.PROMOTE_GOLD)) && (
          <Link to="/pipeline/promotions">
            <Card className="hover:border-border2 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-gold-bg text-gold-text">
                  <CheckCircle size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text group-hover:text-accent transition-colors">
                    Promotion Requests
                  </p>
                  <p className="text-xs text-muted">
                    {pendingPromos.length} pending · {promos?.count ?? 0} total
                  </p>
                </div>
              </div>
            </Card>
          </Link>
        )}
      </div>

      {/* Pending promotions */}
      {pendingPromos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Review</CardTitle>
            <Link to="/pipeline/promotions?status=pending">
              <span className="text-xs text-accent hover:underline">View all →</span>
            </Link>
          </CardHeader>
          <div className="space-y-2">
            {pendingPromos.map((p) => (
              <Link
                key={p.id}
                to={`/pipeline/promotions/${p.id}`}
                className="flex items-center justify-between p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">{p.dataset_name}</p>
                  <p className="text-xs text-muted">
                    {p.from_layer} → {p.to_layer} · requested by {p.requested_by_name}
                    {' · '}{formatRelative(p.requested_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <LayerBadge layer={p.to_layer} size="xs" />
                  <StatusBadge status={p.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* Recent runs */}
      {recentRuns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Validation Runs</CardTitle>
            <Link to="/pipeline/runs">
              <span className="text-xs text-accent hover:underline">View all →</span>
            </Link>
          </CardHeader>
          <div className="space-y-2">
            {recentRuns.map((r) => (
              <Link
                key={r.id}
                to={`/pipeline/runs/${r.id}`}
                className="flex items-center justify-between p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">{r.dataset_name}</p>
                  <p className="text-xs text-muted">
                    {r.validation_type} · {r.run_by_name} · {formatRelative(r.run_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  {r.quality_score != null && (
                    <span className="text-xs text-muted">{Math.round(r.quality_score)}/100</span>
                  )}
                  <StatusBadge status={r.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
