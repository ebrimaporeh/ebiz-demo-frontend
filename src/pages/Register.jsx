import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useAuth } from '@/hooks/useAuth'
import { usersApi } from '@/api/users.api'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await usersApi.register({ name: form.name, email: form.email, password: form.password })
      await login(form.email, form.password)
      navigate({ to: ROUTES.DASHBOARD })
    } catch (err) {
      const data = err?.response?.data
      if (data?.email) setError(data.email[0])
      else if (data?.detail) setError(data.detail)
      else setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-xl p-6 space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-text">Create your account</h2>
        <p className="text-xs text-muted mt-0.5">You'll join as a Viewer. An admin can upgrade your role.</p>
      </div>

      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">
          {error}
        </div>
      )}

      <Input
        label="Full name"
        placeholder="Ada Lovelace"
        value={form.name}
        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        required
        autoFocus
      />
      <Input
        label="Email"
        type="email"
        placeholder="you@gambih.org"
        value={form.email}
        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        required
      />
      <Input
        label="Password"
        type="password"
        placeholder="Min. 8 characters"
        value={form.password}
        onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
        required
      />
      <Input
        label="Confirm password"
        type="password"
        placeholder="Repeat password"
        value={form.confirm}
        onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
        required
      />

      <Button type="submit" loading={loading} className="w-full">
        Create account
      </Button>

      <p className="text-xs text-muted text-center">
        Already have an account?{' '}
        <a href={ROUTES.LOGIN} className="text-accent hover:underline">
          Sign in
        </a>
      </p>
    </form>
  )
}
