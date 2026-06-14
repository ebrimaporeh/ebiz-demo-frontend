import { useAuth } from '@/hooks/useAuth'

export default function RoleGuard({ roles, fallback = null, children }) {
  const { user } = useAuth()
  const allowed = Array.isArray(roles) ? roles : [roles]
  if (!user || !allowed.includes(user.role)) return fallback
  return children
}
