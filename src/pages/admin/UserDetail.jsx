import { useState } from 'react'
import { useParams, Link } from '@tanstack/react-router'
import { useUserDetail, useUpdateUser, useDeactivateUser, useReactivateUser } from '@/hooks/useUsers'
import { useEntityHistory } from '@/hooks/useAudit'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { NativeSelect } from '@/components/ui/Select'
import { PageSpinner } from '@/components/ui/Spinner'
import UserAvatar from '@/components/common/UserAvatar'
import AuditFeed from '@/components/common/AuditFeed'
import { ALL_ROLES, ROLE_LABELS } from '@/constants'
import { formatDate, formatDateTime } from '@/utils/format'

export default function UserDetailPage() {
  const { id } = useParams({ strict: false })
  const { user: me } = useAuth()

  const { data: userDetail, isLoading } = useUserDetail(id)
  const { data: history }               = useEntityHistory('User', id)
  const update     = useUpdateUser()
  const deactivate = useDeactivateUser()
  const reactivate = useReactivateUser()

  const [role, setRole] = useState('')
  const [saved, setSaved] = useState(false)

  if (isLoading) return <PageSpinner />
  if (!userDetail) return null

  const isSelf = me?.id === userDetail.id

  async function handleRoleChange(e) {
    const newRole = e.target.value
    setRole(newRole)
    await update.mutateAsync({ id, data: { role: newRole } })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-8 max-w-screen-lg space-y-6">
      <Link to="/admin/users" className="text-xs text-muted hover:text-text mb-2 inline-block">← Users</Link>

      <div className="flex items-start gap-5">
        <UserAvatar user={userDetail} size={64} />
        <div className="flex-1">
          <h1 className="font-heading text-2xl text-text">{userDetail.name}</h1>
          <p className="text-sm text-muted">{userDetail.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="primary" size="sm" className="capitalize">{userDetail.role}</Badge>
            <Badge variant={userDetail.is_active ? 'success' : 'danger'} size="sm">
              {userDetail.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>
        {!isSelf && (
          <div>
            {userDetail.is_active ? (
              <Button
                variant="danger"
                size="sm"
                loading={deactivate.isPending}
                onClick={() => deactivate.mutate(id)}
              >
                Deactivate
              </Button>
            ) : (
              <Button
                variant="success"
                size="sm"
                loading={reactivate.isPending}
                onClick={() => reactivate.mutate(id)}
              >
                Reactivate
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
          <dl className="space-y-3 text-sm">
            {[
              ['Email', userDetail.email],
              ['Joined', formatDate(userDetail.date_joined)],
              ['Bio', userDetail.bio || '—'],
              ['Phone', userDetail.phone || '—'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="text-text">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Role & Permissions</CardTitle>
            {saved && <span className="text-xs text-success">Saved!</span>}
          </CardHeader>
          <div className="space-y-4">
            {!isSelf && (
              <NativeSelect
                label="Platform role"
                options={ALL_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))}
                value={role || userDetail.role}
                onChange={handleRoleChange}
              />
            )}
            <div>
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Permissions</p>
              <div className="flex flex-wrap gap-1.5">
                {(userDetail.platform_permissions ?? []).map((p) => (
                  <Badge key={p} variant="default" size="xs">{p.replace(/_/g, ' ')}</Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
        <AuditFeed
          entries={(history?.results ?? history ?? []).slice(0, 10).map((e) => ({
            ...e,
            actor_name: e.actor_name || e.actor_role,
          }))}
        />
      </Card>
    </div>
  )
}
