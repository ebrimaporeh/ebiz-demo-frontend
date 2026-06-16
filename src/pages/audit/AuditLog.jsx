import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Download, Search } from 'lucide-react'
import { useAuditList, useAuditStats } from '@/hooks/useAudit'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import BarChartWidget from '@/components/ui/charts/BarChartWidget'
import { AUDIT_ACTIONS, ALL_ROLES } from '@/constants'
import { formatDateTime, formatNumber } from '@/utils/format'
import { auditApi } from '@/api/audit.api'

export default function AuditLogPage() {
  const [search,     setSearch]     = useState('')
  const [action,     setAction]     = useState('')
  const [actorRole,  setActorRole]  = useState('')
  const [layer,      setLayer]      = useState('')
  const [since,      setSince]      = useState('')
  const [until,      setUntil]      = useState('')
  const [page,       setPage]       = useState(1)

  const filters = {
    page,
    ...(search    && { search }),
    ...(action    && { action }),
    ...(actorRole && { actor_role: actorRole }),
    ...(layer     && { layer }),
    ...(since     && { since }),
    ...(until     && { until }),
  }

  const { data, isLoading } = useAuditList(filters)
  const { data: stats }     = useAuditStats()
  const entries = data?.results ?? []

  const topActionsData = (stats?.top_actions ?? []).map((a) => ({
    name: a.action?.replace(/_/g, ' ') ?? '', value: a.count,
  }))

  function handleExport() {
    const qs = new URLSearchParams({
      ...(action    && { action }),
      ...(actorRole && { actor_role: actorRole }),
      ...(layer     && { layer }),
      ...(since     && { since }),
      ...(until     && { until }),
    }).toString()
    window.open(`/api/v1/audit/export/${qs ? `?${qs}` : ''}`, '_blank')
  }

  return (
    <div className="p-8 max-w-screen-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl text-text">Audit Log</h1>
          <p className="text-sm text-muted">{data?.count ?? 0} entries</p>
        </div>
        <Button variant="secondary" size="sm" leftIcon={<Download size={14} />} onClick={handleExport}>
          Export CSV
        </Button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <p className="text-xs text-muted uppercase tracking-wide mb-1">Total entries</p>
            <p className="text-2xl font-bold font-heading text-text">{formatNumber(stats.total)}</p>
          </Card>
          <Card>
            <p className="text-xs text-muted uppercase tracking-wide mb-1">Last 24h</p>
            <p className="text-2xl font-bold font-heading text-accent">{formatNumber(stats.last_24h)}</p>
          </Card>
          <Card>
            <p className="text-xs text-muted uppercase tracking-wide mb-1">Last 7 days</p>
            <p className="text-2xl font-bold font-heading text-text">{formatNumber(stats.last_7d)}</p>
          </Card>
          <Card>
            <CardHeader><CardTitle>Top Actions</CardTitle></CardHeader>
            {topActionsData.length > 0 ? (
              <BarChartWidget data={topActionsData} dataKey="value" xKey="name" height={120} />
            ) : (
              <p className="text-xs text-muted">No data</p>
            )}
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <Input
          placeholder="Search entity name…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          leftIcon={<Search size={14} />}
          className="w-56"
        />
        <Select
          options={AUDIT_ACTIONS}
          placeholder="All actions"
          value={action}
          onChange={(opt) => { setAction(opt?.value ?? ''); setPage(1) }}
          isClearable
          wrapperClassName="w-48"
        />
        <Select
          options={ALL_ROLES.map((r) => ({ value: r, label: r }))}
          placeholder="All roles"
          value={actorRole}
          onChange={(opt) => { setActorRole(opt?.value ?? ''); setPage(1) }}
          isClearable
          wrapperClassName="w-36"
        />
        <Select
          options={[
            { value: 'bronze', label: 'Bronze' },
            { value: 'silver', label: 'Silver' },
            { value: 'gold',   label: 'Gold' },
          ]}
          placeholder="All layers"
          value={layer}
          onChange={(opt) => { setLayer(opt?.value ?? ''); setPage(1) }}
          isClearable
          wrapperClassName="w-32"
        />
        <Input type="datetime-local" value={since} onChange={(e) => { setSince(e.target.value); setPage(1) }} className="w-48" />
        <Input type="datetime-local" value={until} onChange={(e) => { setUntil(e.target.value); setPage(1) }} className="w-48" />
        {(search || action || actorRole || layer || since || until) && (
          <Button variant="ghost" size="sm" onClick={() => {
            setSearch(''); setAction(''); setActorRole(''); setLayer(''); setSince(''); setUntil(''); setPage(1)
          }}>
            Clear
          </Button>
        )}
      </div>

      {/* Table */}
      {isLoading ? (
        <PageSpinner />
      ) : entries.length === 0 ? (
        <EmptyState title="No audit entries found" />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>Timestamp</Th>
                <Th>Actor</Th>
                <Th>Role</Th>
                <Th>Action</Th>
                <Th>Entity</Th>
                <Th>Layer</Th>
              </tr>
            </Thead>
            <Tbody>
              {entries.map((e) => (
                <Tr key={e.id}>
                  <Td><span className="font-mono text-xs text-muted">{formatDateTime(e.timestamp)}</span></Td>
                  <Td><span className="text-text">{e.actor_name ?? e.actor_role}</span></Td>
                  <Td>
                    <Badge variant="default" size="xs" className="capitalize">{e.actor_role}</Badge>
                  </Td>
                  <Td>
                    <code className="text-xs text-muted">{e.action}</code>
                  </Td>
                  <Td>
                    <div>
                      <span className="text-text text-xs">{e.entity_name || e.entity_id}</span>
                      <span className="text-muted text-xs ml-1">({e.entity_type})</span>
                    </div>
                  </Td>
                  <Td>
                    {e.layer ? (
                      <Badge
                        variant={e.layer === 'bronze' ? 'bronze' : e.layer === 'silver' ? 'silver' : 'gold'}
                        size="xs"
                      >
                        {e.layer}
                      </Badge>
                    ) : '—'}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination page={page} total={data?.count ?? 0} onChange={setPage} />
        </>
      )}
    </div>
  )
}
