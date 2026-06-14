import { Link } from '@tanstack/react-router'
import { ShieldX } from 'lucide-react'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-8">
      <div className="text-center space-y-4 max-w-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-danger/10 border border-danger/20">
          <ShieldX size={28} className="text-danger" />
        </div>
        <h1 className="font-heading text-2xl text-text">Access Denied</h1>
        <p className="text-sm text-muted">
          You don't have permission to view this page. Contact an administrator if you
          believe this is a mistake.
        </p>
        <Link to={ROUTES.DASHBOARD}>
          <Button variant="secondary">Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}
