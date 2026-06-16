import { Link, useRouterState } from '@tanstack/react-router'
import {
  LayoutDashboard, Database, GitMerge, BookOpen,
  ScrollText, TreePine, Users, User, LogOut, ChevronRight, UploadCloud, LogIn,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES, PERMS, ROLES } from '@/constants'
import UserAvatar from '@/components/common/UserAvatar'

const NAV = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    to: ROUTES.DASHBOARD,
    alwaysVisible: true,
  },
  {
    label: 'Datasets',
    icon: Database,
    to: ROUTES.DATASETS,
    alwaysVisible: true,
  },
  {
    label: 'Ingest Data',
    icon: UploadCloud,
    to: ROUTES.INGEST,
    perm: PERMS.INGEST_BRONZE,
  },
  {
    label: 'Pipeline',
    icon: GitMerge,
    to: ROUTES.PIPELINE,
    anyPerms: [PERMS.VALIDATE_SILVER, PERMS.PROMOTE_GOLD, PERMS.INGEST_BRONZE],
  },
  {
    label: 'Catalog',
    icon: BookOpen,
    to: ROUTES.CATALOG,
    alwaysVisible: true,
  },
  {
    label: 'Audit Log',
    icon: ScrollText,
    to: ROUTES.AUDIT,
    perm: PERMS.VIEW_AUDIT_LOG,
  },
  {
    label: 'Taxonomy',
    icon: TreePine,
    to: ROUTES.TAXONOMY,
    perm: PERMS.MANAGE_TAXONOMY,
  },
  {
    label: 'Users',
    icon: Users,
    to: ROUTES.ADMIN_USERS,
    role: ROLES.ADMIN,
  },
]

export default function Sidebar() {
  const { user, hasPermission, logout } = useAuth()
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  const visibleNav = NAV.filter((item) => {
    if (item.alwaysVisible) return true
    if (item.role) return user?.role === item.role
    if (item.perm) return hasPermission(item.perm)
    if (item.anyPerms) return item.anyPerms.some((p) => hasPermission(p))
    return true
  })

  return (
    <aside className="w-60 shrink-0 flex flex-col h-screen sticky top-0 bg-surface border-r border-border">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-border">
        <span className="font-heading text-lg text-accent leading-none">GAMBIH</span>
        <p className="text-[10px] text-muted mt-0.5 tracking-wider uppercase">Data Platform</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {visibleNav.map((item) => {
          const Icon = item.icon
          const active = pathname === item.to || pathname.startsWith(item.to + '/')
          return (
            <Link
              key={item.to}
              to={item.to}
              className={[
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors mb-0.5',
                active
                  ? 'bg-accent/10 text-accent font-medium'
                  : 'text-muted hover:bg-surface2 hover:text-text',
              ].join(' ')}
            >
              <Icon size={16} className="shrink-0" />
              {item.label}
              {active && <ChevronRight size={12} className="ml-auto opacity-50" />}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-border px-3 py-3 space-y-1">
        {user ? (
          <>
            <Link
              to={ROUTES.PROFILE}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted hover:bg-surface2 hover:text-text transition-colors"
            >
              <UserAvatar user={user} size={20} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-text truncate">{user.name}</p>
                <p className="text-[10px] text-muted capitalize">{user.role}</p>
              </div>
              <User size={14} className="shrink-0 opacity-50" />
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm text-muted hover:bg-surface2 hover:text-text transition-colors"
            >
              <LogOut size={16} className="shrink-0" />
              Sign out
            </button>
          </>
        ) : (
          <Link
            to={ROUTES.LOGIN}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted hover:bg-surface2 hover:text-text transition-colors"
          >
            <LogIn size={16} className="shrink-0" />
            Sign in
          </Link>
        )}
      </div>
    </aside>
  )
}
