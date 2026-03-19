import Badge from '@/components/ui/Badge'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/constants'

export function StatusBadge({ status, size = 'md' }) {
  const cfg = STATUS_CONFIG[status]
  if (!cfg) return null
  return (
    <Badge variant={status} size={size} dot>
      {cfg.label}
    </Badge>
  )
}

export function PriorityBadge({ priority, size = 'md' }) {
  const cfg = PRIORITY_CONFIG[priority]
  if (!cfg) return null
  return (
    <Badge variant={priority} size={size} dot>
      {cfg.label}
    </Badge>
  )
}

export function PriorityDot({ priority, className = '' }) {
  const cfg = PRIORITY_CONFIG[priority]
  if (!cfg) return null
  return (
    <span
      title={cfg.label}
      className={`
        inline-block w-2 h-2 rounded-full shrink-0
        ${className}
      `}
      style={{ backgroundColor: cfg.dotColor }}
    />
  )
}