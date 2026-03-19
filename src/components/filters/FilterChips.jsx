import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/constants'

export default function FilterChips({
  filters,
  onRemove,
  users = [],
}) {
  const chips = buildChips(filters, users)
  if (chips.length === 0) return null

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-text-muted shrink-0">
        Active:
      </span>
      {chips.map((chip) => (
        <Chip
          key={chip.key}
          label={chip.label}
          color={chip.color}
          onRemove={() => onRemove(chip.key)}
        />
      ))}
    </div>
  )
}

function Chip({ label, color, onRemove }) {
  return (
    <span className="
      inline-flex items-center gap-1.5
      pl-2.5 pr-1.5 py-1
      rounded-full text-xs font-medium
      border transition-all duration-200
      hover:opacity-90
    "
      style={{
        backgroundColor: color + '15',
        borderColor:     color + '30',
        color,
      }}
    >
      {label}
      <button
        onClick={onRemove}
        className="w-3.5 h-3.5 rounded-full flex items-center
                   justify-center hover:bg-white/20
                   transition-colors shrink-0"
        aria-label={`Remove ${label} filter`}
      >
        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={3}>
          <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round"/>
        </svg>
      </button>
    </span>
  )
}

// Build chip list from active filters
function buildChips(filters, users) {
  const chips = []

  if (filters.status && STATUS_CONFIG[filters.status]) {
    const cfg = STATUS_CONFIG[filters.status]
    chips.push({
      key:   'status',
      label: `Status: ${cfg.label}`,
      color: cfg.color,
    })
  }

  if (filters.priority && PRIORITY_CONFIG[filters.priority]) {
    const cfg = PRIORITY_CONFIG[filters.priority]
    chips.push({
      key:   'priority',
      label: `Priority: ${cfg.label}`,
      color: cfg.color,
    })
  }

  if (filters.assignee_id) {
    const user = users.find((u) => String(u.id) === String(filters.assignee_id))
    chips.push({
      key:   'assignee_id',
      label: `Assignee: ${user?.username || filters.assignee_id}`,
      color: '#6366F1',
    })
  }

  if (filters.due_start) {
    chips.push({
      key:   'due_start',
      label: `From: ${filters.due_start.split('T')[0]}`,
      color: '#3B82F6',
    })
  }

  if (filters.due_end) {
    chips.push({
      key:   'due_end',
      label: `To: ${filters.due_end.split('T')[0]}`,
      color: '#3B82F6',
    })
  }

  return chips
}