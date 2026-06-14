import { useState, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { Camera, Trash2, Key } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useUpdateMe, useUploadAvatar, useDeleteAvatar } from '@/hooks/useUsers'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Input, { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import UserAvatar from '@/components/common/UserAvatar'
import Badge from '@/components/ui/Badge'
import { ROUTES, ROLE_LABELS } from '@/constants'
import { formatDate } from '@/utils/format'

export default function ProfilePage() {
  const { user } = useAuth()
  const updateMe = useUpdateMe()
  const uploadAvatar = useUploadAvatar()
  const deleteAvatar = useDeleteAvatar()
  const fileRef = useRef(null)

  const [form, setForm] = useState({
    name:  user?.name  ?? '',
    bio:   user?.bio   ?? '',
    phone: user?.phone ?? '',
  })
  const [saved, setSaved] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    await updateMe.mutateAsync(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('avatar', file)
    await uploadAvatar.mutateAsync(fd)
  }

  return (
    <div className="p-8 max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl text-text">Profile</h1>
        <p className="text-sm text-muted mt-0.5">Manage your personal information</p>
      </div>

      {/* Avatar + basics */}
      <Card>
        <div className="flex items-start gap-5">
          <div className="relative shrink-0">
            <UserAvatar user={user} size={72} />
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-accent text-bg-base flex items-center justify-center hover:bg-accent2 transition-colors"
            >
              <Camera size={13} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div className="flex-1">
            <p className="text-base font-semibold text-text">{user?.name}</p>
            <p className="text-sm text-muted">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="primary" size="xs" className="capitalize">{user?.role}</Badge>
              <Badge variant={user?.is_active ? 'success' : 'danger'} size="xs">
                {user?.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <p className="text-xs text-muted mt-1">
              Joined {formatDate(user?.date_joined)}
            </p>
          </div>
          {user?.avatar_url && (
            <Button
              variant="ghost"
              size="xs"
              leftIcon={<Trash2 size={12} />}
              loading={deleteAvatar.isPending}
              onClick={() => deleteAvatar.mutate()}
            >
              Remove photo
            </Button>
          )}
        </div>
      </Card>

      {/* Edit form */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Display name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Phone number"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="+220 xxx xxxx"
          />
          <Textarea
            label="Bio"
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            placeholder="A short bio…"
            rows={3}
          />
          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" loading={updateMe.isPending}>
              Save changes
            </Button>
            {saved && <span className="text-xs text-success">Saved!</span>}
          </div>
        </form>
      </Card>

      {/* Permissions */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Permissions</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-2">
          {(user?.platform_permissions ?? []).map((p) => (
            <Badge key={p} variant="default" size="sm">
              {p.replace(/_/g, ' ')}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-text">Password</p>
            <p className="text-xs text-muted">Change your account password</p>
          </div>
          <Link to={ROUTES.CHANGE_PASSWORD}>
            <Button variant="secondary" size="sm" leftIcon={<Key size={13} />}>
              Change password
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
