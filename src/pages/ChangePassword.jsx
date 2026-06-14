import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useChangePassword } from '@/hooks/useUsers'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export default function ChangePasswordPage() {
  const { mutateAsync, isPending } = useChangePassword()
  const navigate = useNavigate()
  const [form, setForm] = useState({ current_password: '', new_password: '', confirm_password: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.new_password !== form.confirm_password) {
      setError('New passwords do not match.')
      return
    }
    try {
      await mutateAsync({
        current_password: form.current_password,
        new_password: form.new_password,
        confirm_password: form.confirm_password,
      })
      setSuccess(true)
      setTimeout(() => navigate({ to: ROUTES.PROFILE }), 1500)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to change password.')
    }
  }

  return (
    <div className="p-8 max-w-md space-y-6">
      <div>
        <h1 className="font-heading text-2xl text-text">Change Password</h1>
        <p className="text-sm text-muted mt-0.5">Update your account password</p>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-success/10 border border-success/20 rounded-md px-3 py-2 text-xs text-success">
              Password updated! Redirecting…
            </div>
          )}
          <Input
            label="Current password"
            type="password"
            value={form.current_password}
            onChange={(e) => setForm((f) => ({ ...f, current_password: e.target.value }))}
            required
          />
          <Input
            label="New password"
            type="password"
            placeholder="Min. 8 characters"
            value={form.new_password}
            onChange={(e) => setForm((f) => ({ ...f, new_password: e.target.value }))}
            required
          />
          <Input
            label="Confirm new password"
            type="password"
            value={form.confirm_password}
            onChange={(e) => setForm((f) => ({ ...f, confirm_password: e.target.value }))}
            required
          />
          <div className="flex gap-3 pt-1">
            <Button type="submit" loading={isPending}>Update password</Button>
            <Button type="button" variant="ghost" onClick={() => navigate({ to: ROUTES.PROFILE })}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
