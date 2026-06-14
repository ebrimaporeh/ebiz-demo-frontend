import { Loader2 } from 'lucide-react'

export default function Spinner({ size = 20, className = '' }) {
  return (
    <Loader2
      size={size}
      className={['animate-spin text-muted', className].join(' ')}
    />
  )
}

export function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-64">
      <Spinner size={32} className="text-accent" />
    </div>
  )
}
