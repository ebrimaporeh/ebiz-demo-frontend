import Badge from '@/components/ui/Badge'
import { LAYER_LABELS } from '@/constants'

const VARIANT_MAP = {
  bronze: 'bronze',
  silver: 'silver',
  gold:   'gold',
}

export default function LayerBadge({ layer, size = 'sm', className = '' }) {
  if (!layer) return null
  return (
    <Badge
      variant={VARIANT_MAP[layer] ?? 'default'}
      size={size}
      className={className}
    >
      {LAYER_LABELS[layer] ?? layer}
    </Badge>
  )
}
