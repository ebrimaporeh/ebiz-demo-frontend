import { useAuth } from '@/hooks/useAuth'
import { useDatasets } from '@/hooks/useDatasets'
import { useAuditStats, useAuditList } from '@/hooks/useAudit'
import { usePromotionRequests, useValidationRuns } from '@/hooks/usePipeline'
import { useCatalog } from '@/hooks/useCatalog'
import { useUserList } from '@/hooks/useUsers'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import { PageSpinner } from '@/components/ui/Spinner'
import AuditFeed from '@/components/common/AuditFeed'
import LayerBadge from '@/components/common/LayerBadge'
import BarChartWidget from '@/components/ui/charts/BarChartWidget'
import DonutChartWidget from '@/components/ui/charts/DonutChartWidget'
import { formatNumber, formatRelative } from '@/utils/format'
import { PERMS, ROLES } from '@/constants'
import { Link } from '@tanstack/react-router'

function StatCard({ label, value, sub, color = 'text-text' }) {
  return (
    <Card>
      <p className="text-xs text-muted uppercase tracking-wide mb-1">{label}</p>
      <p className={['text-2xl font-bold font-heading', color].join(' ')}>{value}</p>
      {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
    </Card>
  )
}

export default function DashboardPage() {
  const { user, hasPermission } = useAuth()
  const role = user?.role

  const isAdmin     = role === ROLES.ADMIN
  const isAnalyst   = role === ROLES.ANALYST
  const isReviewer  = role === ROLES.REVIEWER
  const isPublisher = role === ROLES.PUBLISHER

  const canSeeDatasets = hasPermission(PERMS.VIEW_BRONZE) || hasPermission(PERMS.VIEW_SILVER) || hasPermission(PERMS.VIEW_GOLD)
  const canSeePipeline = hasPermission(PERMS.VALIDATE_SILVER) || hasPermission(PERMS.PROMOTE_GOLD)
  const canSeeAudit    = hasPermission(PERMS.VIEW_AUDIT_LOG)

  const { data: allDatasets } = useDatasets({ page_size: 200 })
  const { data: auditStats }  = useAuditStats()
  const { data: recentAudit } = useAuditList({ page_size: 8 })
  const { data: promotions }  = usePromotionRequests({ status: 'pending' })
  const { data: runs }        = useValidationRuns({ page_size: 5 })
  const { data: catalog }     = useCatalog({ status: 'published', page_size: 100 })
  const { data: users }       = useUserList({})

  const datasets = allDatasets?.results ?? []
  const bronze = datasets.filter((d) => d.layer === 'bronze').length
  const silver = datasets.filter((d) => d.layer === 'silver').length
  const gold   = datasets.filter((d) => d.layer === 'gold').length

  const layerData = [
    { name: 'Bronze', value: bronze },
    { name: 'Silver', value: silver },
    { name: 'Gold',   value: gold },
  ]

  return (
    <div className="p-8 space-y-8 max-w-screen-2xl">
      {/* Greeting */}
      <div>
        <h1 className="font-heading text-2xl text-text">
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-muted mt-0.5 capitalize">{role} · GAMBIH Data Platform</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-4">
        {canSeeDatasets && (
          <>
            <StatCard label="Total Datasets" value={formatNumber(allDatasets?.count ?? 0)} />
            <StatCard label="Gold Datasets" value={formatNumber(gold)} color="text-gold-text" />
          </>
        )}
        {canSeeAudit && (
          <StatCard
            label="Actions (24h)"
            value={formatNumber(auditStats?.last_24h ?? 0)}
            sub="audit entries"
          />
        )}
        {isAdmin && (
          <StatCard label="Platform Users" value={formatNumber(users?.count ?? 0)} />
        )}
        {isPublisher && (
          <StatCard label="Published Entries" value={formatNumber(catalog?.count ?? 0)} sub="in catalog" />
        )}
        {canSeePipeline && (
          <StatCard
            label="Pending Promotions"
            value={formatNumber(promotions?.count ?? 0)}
            color={promotions?.count > 0 ? 'text-warning' : 'text-text'}
          />
        )}
      </div>

      {/* Charts + Feed row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Layer distribution */}
        {canSeeDatasets && (
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Pipeline Layers</CardTitle>
            </CardHeader>
            <BarChartWidget
              data={layerData}
              dataKey="value"
              xKey="name"
              colors={['#fbbf24', '#94a3b8', '#fcd34d']}
              height={160}
            />
          </Card>
        )}

        {/* Recent activity */}
        {canSeeAudit && (
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <Link to="/audit" className="text-xs text-accent hover:underline">View all →</Link>
            </CardHeader>
            <AuditFeed
              entries={(recentAudit?.results ?? []).map((e) => ({
                ...e,
                actor_name: e.actor_name || e.actor_role,
              }))}
            />
          </Card>
        )}
      </div>

      {/* Pending work section */}
      {canSeePipeline && (promotions?.results?.length > 0 || runs?.results?.length > 0) && (
        <div className="grid grid-cols-2 gap-6">
          {/* Pending promotions */}
          {promotions?.results?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Pending Promotions</CardTitle>
                <Link to="/pipeline/promotions" className="text-xs text-accent hover:underline">View all →</Link>
              </CardHeader>
              <div className="space-y-2">
                {promotions.results.slice(0, 5).map((p) => (
                  <Link
                    key={p.id}
                    to={`/pipeline/promotions/${p.id}`}
                    className="flex items-center justify-between p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-text truncate">{p.dataset_name}</p>
                      <p className="text-[10px] text-muted">
                        {p.from_layer} → {p.to_layer} · {formatRelative(p.requested_at)}
                      </p>
                    </div>
                    <LayerBadge layer={p.to_layer} size="xs" />
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {/* Recent validation runs */}
          {runs?.results?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Validation Runs</CardTitle>
                <Link to="/pipeline/runs" className="text-xs text-accent hover:underline">View all →</Link>
              </CardHeader>
              <div className="space-y-2">
                {runs.results.slice(0, 5).map((r) => (
                  <Link
                    key={r.id}
                    to={`/pipeline/runs/${r.id}`}
                    className="flex items-center justify-between p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-text truncate">{r.dataset_name}</p>
                      <p className="text-[10px] text-muted">{formatRelative(r.run_at)}</p>
                    </div>
                    <span
                      className={[
                        'text-[10px] px-2 py-0.5 rounded-full font-medium',
                        r.status === 'passed' ? 'bg-success/20 text-success' :
                        r.status === 'failed' ? 'bg-danger/20 text-danger' :
                        'bg-surface2 text-muted',
                      ].join(' ')}
                    >
                      {r.status}
                    </span>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Catalog for researchers/viewers */}
      {(role === ROLES.RESEARCHER || role === ROLES.VIEWER) && (
        <Card>
          <CardHeader>
            <CardTitle>Published Catalog</CardTitle>
            <Link to="/catalog" className="text-xs text-accent hover:underline">Browse all →</Link>
          </CardHeader>
          <div className="grid grid-cols-3 gap-3">
            {(catalog?.results ?? []).slice(0, 6).map((entry) => (
              <Link
                key={entry.id}
                to={`/catalog/${entry.id}`}
                className="p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
              >
                <p className="text-xs font-medium text-text line-clamp-1">{entry.title}</p>
                <p className="text-[10px] text-muted mt-0.5">{entry.access_tier?.replace('_', ' ')}</p>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
