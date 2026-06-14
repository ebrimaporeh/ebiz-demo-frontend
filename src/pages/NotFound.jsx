import { Link } from '@tanstack/react-router'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-8">
      <div className="text-center space-y-4 max-w-sm">
        <p className="text-7xl font-heading text-accent/30">404</p>
        <h1 className="font-heading text-2xl text-text">Page not found</h1>
        <p className="text-sm text-muted">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to={ROUTES.DASHBOARD}>
          <Button variant="secondary">Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}
