import { PriorityDot, StatusBadge } from '@/components/tasks/TaskBadge'
import { formatDateShort, getDueDateColor } from '@/utils/dates'
import Avatar from '@/components/ui/Avatar'

// Custom drag preview shown while dragging
// react-beautiful-dnd handles its own preview,
// but this component gives a polished floating card look
// when used as a custom drag layer wrapper

export default function DragPreviewCard({ task }) {
  if (!task) return null

  const dueDateColor = getDueDateColor(task.due_date)

  return (
    <div
      className="
        w-72 rounded-xl p-4 pointer-events-none
        shadow-glow-lg border border-primary/40
        rotate-2
      "
      style={{
        background:     '#1A1A24',
        backdropFilter: 'blur(12px)',
        boxShadow:      '0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(99,102,241,0.3)',
      }}
    >
      {/* Top row */}
      <div className="flex items-start gap-2 mb-2">
        <PriorityDot priority={task.priority} className="mt-0.5" />
        <p className="text-sm font-semibold text-text-primary
                      line-clamp-2 flex-1">
          {task.title}
        </p>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-text-muted line-clamp-2 mb-3 pl-4">
          {task.description}
        </p>
      )}

      {/* Bottom row */}
      <div className="flex items-center justify-between pl-4">
        <StatusBadge status={task.status} size="sm" />
        <div className="flex items-center gap-2">
          {task.due_date && (
            <span className={`text-xs font-medium ${dueDateColor}`}>
              {formatDateShort(task.due_date)}
            </span>
          )}
          {task.assignee && (
            <Avatar username={task.assignee.username} size="xs" />
          )}
        </div>
      </div>
    </div>
  )
}