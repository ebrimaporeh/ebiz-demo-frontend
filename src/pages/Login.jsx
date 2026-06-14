import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Eye, EyeOff, Mail, Lock, Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/constants'

const SEED_PASSWORD = 'Gambih@2026!'

const SEED_USERS = [
  {
    email: 'admin@gambih.org',
    name:  'Amadou Fofana',
    role:  'admin',
    bio:   'Platform administrator and data governance lead.',
  },
  {
    email: 'analyst@gambih.org',
    name:  'Binta Ceesay',
    role:  'analyst',
    bio:   'Agriculture and rural economy data analyst.',
  },
  {
    email: 'analyst2@gambih.org',
    name:  'Kebba Saho',
    role:  'analyst',
    bio:   'Health and nutrition data specialist.',
  },
  {
    email: 'reviewer@gambih.org',
    name:  'Fatou Jammeh',
    role:  'reviewer',
    bio:   'Senior data quality reviewer.',
  },
  {
    email: 'reviewer2@gambih.org',
    name:  'Lamin Touray',
    role:  'reviewer',
    bio:   'Statistical validation specialist.',
  },
  {
    email: 'publisher@gambih.org',
    name:  'Mariama Dibba',
    role:  'publisher',
    bio:   'Curating and publishing open data products.',
  },
  {
    email: 'researcher@gambih.org',
    name:  'Ousman Ndow',
    role:  'researcher',
    bio:   'Academic researcher — University of The Gambia.',
  },
  {
    email: 'viewer@gambih.org',
    name:  'Isatou Barry',
    role:  'viewer',
    bio:   'Public sector stakeholder with read access.',
  },
]

const ROLE_COLORS = {
  admin:      { dot: 'bg-danger',  badge: 'bg-danger/15 text-danger border-danger/25' },
  analyst:    { dot: 'bg-info',    badge: 'bg-info/15 text-info border-info/25' },
  reviewer:   { dot: 'bg-warning', badge: 'bg-warning/15 text-warning border-warning/25' },
  publisher:  { dot: 'bg-success', badge: 'bg-success/15 text-success border-success/25' },
  researcher: { dot: 'bg-accent',  badge: 'bg-accent/15 text-accent border-accent/25' },
  viewer:     { dot: 'bg-muted',   badge: 'bg-surface2 text-muted border-border' },
}

function Initials({ name, role }) {
  const letters = name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  const colors = {
    admin:      'bg-danger/20 text-danger',
    analyst:    'bg-info/20 text-info',
    reviewer:   'bg-warning/20 text-warning',
    publisher:  'bg-success/20 text-success',
    researcher: 'bg-accent/20 text-accent',
    viewer:     'bg-surface2 text-muted',
  }
  return (
    <div
      className={[
        'w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0',
        colors[role] ?? colors.viewer,
      ].join(' ')}
    >
      {letters}
    </div>
  )
}

function UserCard({ user, onLogin, loadingEmail }) {
  const isLoading = loadingEmail === user.email
  const rc = ROLE_COLORS[user.role] ?? ROLE_COLORS.viewer

  return (
    <button
      type="button"
      disabled={!!loadingEmail}
      onClick={() => onLogin(user.email)}
      className={[
        'w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left',
        'bg-surface hover:bg-surface2 border-border hover:border-border2',
        'disabled:opacity-60 disabled:cursor-not-allowed',
        'focus:outline-none focus-visible:ring-1 focus-visible:ring-accent/50',
        isLoading ? 'ring-1 ring-accent/40' : '',
      ].join(' ')}
    >
      {isLoading ? (
        <div className="w-9 h-9 flex items-center justify-center shrink-0">
          <Loader2 size={18} className="animate-spin text-accent" />
        </div>
      ) : (
        <Initials name={user.name} role={user.role} />
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-text truncate">{user.name}</p>
        <p className="text-[10px] text-muted truncate">{user.email}</p>
      </div>

      <span
        className={[
          'shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full border capitalize',
          rc.badge,
        ].join(' ')}
      >
        {user.role}
      </span>
    </button>
  )
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [form,         setForm]         = useState({ email: '', password: '' })
  const [showPw,       setShowPw]       = useState(false)
  const [loading,      setLoading]      = useState(false)
  const [loadingEmail, setLoadingEmail] = useState('')
  const [error,        setError]        = useState('')

  async function doLogin(email, password) {
    setError('')
    try {
      await login(email, password)
      navigate({ to: ROUTES.DASHBOARD })
    } catch (err) {
      setError(err?.response?.data?.detail || 'Invalid credentials.')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    await doLogin(form.email, form.password)
    setLoading(false)
  }

  async function handleQuickLogin(email) {
    setLoadingEmail(email)
    await doLogin(email, SEED_PASSWORD)
    setLoadingEmail('')
  }

  return (
    <div className="space-y-5">
      {/* Manual form */}
      <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-text">Sign in</h2>
          <p className="text-xs text-muted mt-0.5">Enter your credentials to continue</p>
        </div>

        {error && (
          <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}

        <Input
          label="Email"
          type="email"
          placeholder="you@gambih.org"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          leftIcon={<Mail size={14} />}
          required
          autoFocus
        />

        <Input
          label="Password"
          type={showPw ? 'text' : 'password'}
          placeholder="••••••••"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          leftIcon={<Lock size={14} />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="hover:text-text"
            >
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          }
          required
        />

        <Button type="submit" loading={loading} className="w-full">
          Sign in
        </Button>

        <p className="text-xs text-muted text-center">
          New to the platform?{' '}
          <a href={ROUTES.REGISTER} className="text-accent hover:underline">
            Create an account
          </a>
        </p>
      </form>

      {/* Quick-access demo cards */}
      <div className="bg-surface border border-border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="h-px flex-1 bg-border" />
          <p className="text-[10px] text-muted uppercase tracking-widest whitespace-nowrap">
            Demo accounts · click to sign in
          </p>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SEED_USERS.map((user) => (
            <UserCard
              key={user.email}
              user={user}
              onLogin={handleQuickLogin}
              loadingEmail={loadingEmail}
            />
          ))}
        </div>

        <p className="text-[10px] text-muted text-center">
          All demo accounts use the same password
        </p>
      </div>
    </div>
  )
}
