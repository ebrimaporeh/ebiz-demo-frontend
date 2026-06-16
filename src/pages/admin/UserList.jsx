import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Search, UserCheck, UserX } from 'lucide-react'
import { useUserList, useDeactivateUser, useReactivateUser } from '@/hooks/useUsers'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import UserAvatar from '@/components/common/UserAvatar'
import { ALL_ROLES, ROLE_LABELS } from '@/constants'
import { formatDate } from '@/utils/format'

export default function UserListPage() {
  const navigate = useNavigate()
  const [search,    setSearch]    = useState('')
  const [role,      setRole]      = useState('')
  const [isActive,  setIsActive]  = useState('')
  const [page,      setPage]      = useState(1)

  const { data, isLoading } = useUserList({
    page,
    ...(search   && { search }),
    ...(role     && { role }),
    ...(isActive !== '' && { is_active: isActive }),
  })
  const users = data?.results ?? []
  const deactivate = useDeactivateUser()
  const reactivate = useReactivateUser()

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl text-text">User Management</h1>
        <p className="text-sm text-muted">{data?.count ?? 0} users</p>
      </div>

      <div className="flex items-center gap-3">
        <Input
          placeholder="Search users…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          leftIcon={<Search size={14} />}
          className="w-64"
        />
        <Select
          options={ALL_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))}
          placeholder="All roles"
          value={role}
          onChange={(opt) => { setRole(opt?.value ?? ''); setPage(1) }}
          isClearable
          wrapperClassName="w-36"
        />
        <Select
          options={[{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }]}
          placeholder="All statuses"
          value={isActive}
          onChange={(opt) => { setIsActive(opt?.value ?? ''); setPage(1) }}
          isClearable
          wrapperClassName="w-36"
        />
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>User</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th>Joined</Th>
                <Th>Actions</Th>
              </tr>
            </Thead>
            <Tbody>
              {users.map((u) => (
                <Tr key={u.id} onClick={() => navigate({ to: `/admin/users/${u.id}` })}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={u} size={28} />
                      <div>
                        <p className="text-sm font-medium text-text">{u.name}</p>
                        <p className="text-xs text-muted">{u.email}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <Badge variant="primary" size="xs" className="capitalize">{u.role}</Badge>
                  </Td>
                  <Td>
                    <Badge variant={u.is_active ? 'success' : 'danger'} size="xs">
                      {u.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </Td>
                  <Td><span className="text-muted text-xs">{formatDate(u.date_joined)}</span></Td>
                  <Td>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      {u.is_active ? (
                        <Button
                          variant="ghost"
                          size="xs"
                          leftIcon={<UserX size={12} />}
                          loading={deactivate.isPending}
                          onClick={() => deactivate.mutate(u.id)}
                        >
                          Deactivate
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="xs"
                          leftIcon={<UserCheck size={12} />}
                          loading={reactivate.isPending}
                          onClick={() => reactivate.mutate(u.id)}
                        >
                          Reactivate
                        </Button>
                      )}
                    </div>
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
