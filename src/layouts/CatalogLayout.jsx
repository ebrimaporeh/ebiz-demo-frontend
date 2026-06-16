import { Outlet, Link, useRouterState } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { BookOpen, LayoutDashboard, LogIn, UserPlus, User, LogOut, ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import UserAvatar from '@/components/common/UserAvatar'
import { ROUTES } from '@/constants'

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface2 transition-colors text-sm"
      >
        <UserAvatar user={user} size={20} />
        <span className="text-text font-medium hidden sm:block max-w-[120px] truncate">{user.name}</span>
        <ChevronDown size={12} className="text-muted" />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-48 bg-surface border border-border rounded-lg shadow-lg py-1 z-50">
          <Link
            to={ROUTES.DASHBOARD}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted hover:bg-surface2 hover:text-text transition-colors"
          >
            <LayoutDashboard size={14} />
            Dashboard
          </Link>
          <Link
            to={ROUTES.PROFILE}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted hover:bg-surface2 hover:text-text transition-colors"
          >
            <User size={14} />
            Profile
          </Link>
          <div className="border-t border-border my-1" />
          <button
            type="button"
            onClick={() => { logout(); setOpen(false) }}
            className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-muted hover:bg-surface2 hover:text-text transition-colors"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

export default function CatalogLayout() {
  const { user, logout } = useAuth()
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Top nav */}
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
        <div className="max-w-screen-xl mx-auto px-6 h-full flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to={ROUTES.CATALOG} className="flex items-center gap-2.5 shrink-0">
            <div className="p-1.5 rounded-md bg-accent/10">
              <BookOpen size={16} className="text-accent" />
            </div>
            <div>
              <span className="font-heading text-base text-accent leading-none">GAMBIH</span>
              <span className="text-muted text-xs ml-1.5 hidden sm:inline">Data Catalog</span>
            </div>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to={ROUTES.CATALOG}
              className={[
                'px-3 py-1.5 rounded-md text-sm transition-colors',
                pathname === ROUTES.CATALOG || pathname.startsWith('/catalog/')
                  ? 'bg-accent/10 text-accent font-medium'
                  : 'text-muted hover:text-text hover:bg-surface2',
              ].join(' ')}
            >
              Browse
            </Link>
            {user && (
              <Link
                to={ROUTES.DASHBOARD}
                className="px-3 py-1.5 rounded-md text-sm text-muted hover:text-text hover:bg-surface2 transition-colors"
              >
                Dashboard
              </Link>
            )}
          </nav>

          {/* Auth section */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <UserMenu user={user} logout={logout} />
            ) : (
              <>
                <Link
                  to={ROUTES.LOGIN}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted hover:text-text hover:bg-surface2 transition-colors border border-border"
                >
                  <LogIn size={13} />
                  Sign in
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm bg-accent text-white hover:bg-accent/90 transition-colors font-medium"
                >
                  <UserPlus size={13} />
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Page content */}
      <motion.main
        key="catalog-main"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface mt-auto">
        <div className="max-w-screen-xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <div className="flex items-center gap-2">
            <BookOpen size={12} className="text-accent" />
            <span>GAMBIH Data Platform · The Gambia &amp; West Africa</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Open data for economic development</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
