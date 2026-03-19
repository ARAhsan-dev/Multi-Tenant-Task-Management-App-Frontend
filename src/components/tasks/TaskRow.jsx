import { memo } from 'react'
import Avatar from '@/components/ui/Avatar'
import { StatusBadge, PriorityBadge } from './TaskBadge'
import QuickActions from './QuickActions'
import { formatDateShort, getDueDateColor } from '@/utils/dates'
import { highlightMatch, truncate } from '@/utils/strings'

const TaskRow = memo(function TaskRow({
  task,
  onOpen,
  onEdit,
  searchQuery    = '',
  selected       = false,
  onToggleSelect,
}) {
  const dueDateColor = getDueDateColor(task.due_date)

  return (
    <div
      onClick={() => onOpen(task)}
      className={`
        group flex items-center gap-4 px-4 py-3
        border-b border-border-subtle cursor-pointer
        transition-colors duration-150
        ${selected
          ? 'bg-primary/5 border-l-2 border-l-primary'
          : 'hover:bg-bg-elevated'
        }
      `}
    >
      {/* ── Checkbox ── */}
      <div
        onClick={(e) => {
          e.stopPropagation()
          onToggleSelect?.(task.id)
        }}
        className="shrink-0"
      >
        <div className={`
          w-4 h-4 rounded border-2 flex items-center
          justify-center transition-all duration-150 cursor-pointer
          ${selected
            ? 'bg-primary border-primary'
            : 'border-border-strong hover:border-primary/50'
          }
        `}>
          {selected && (
            <svg className="w-2.5 h-2.5 text-white"
                 viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth={3}>
              <path d="M20 6L9 17l-5-5"
                    strokeLinecap="round"
                    strokeLinejoin="round"/>
            </svg>
          )}
        </div>
      </div>

      {/* ── Priority dot ── */}
      <div className="flex items-center justify-center w-4 shrink-0">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{
            backgroundColor:
              task.priority === 'high'   ? '#EF4444' :
              task.priority === 'medium' ? '#F59E0B' : '#10B981'
          }}
        />
      </div>

      {/* ── Title ── */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">
          <HighlightText text={task.title} query={searchQuery} />
        </p>
        {task.description && (
          <p className="text-xs text-text-muted truncate mt-0.5">
            <HighlightText
              text={truncate(task.description, 80)}
              query={searchQuery}
            />
          </p>
        )}
      </div>

      {/* ── Status ── */}
      <div className="hidden sm:block shrink-0">
        <StatusBadge status={task.status} size="sm" />
      </div>

      {/* ── Priority ── */}
      <div className="hidden md:block shrink-0">
        <PriorityBadge priority={task.priority} size="sm" />
      </div>

      {/* ── Due date ── */}
      <div className="hidden lg:block shrink-0 w-20 text-right">
        <span className={`text-xs font-medium ${dueDateColor}`}>
          {formatDateShort(task.due_date)}
        </span>
      </div>

      {/* ── Assignee ── */}
      <div className="shrink-0">
        {task.assignee && (
          <Avatar
            username={task.assignee.username}
            size="sm"
            showTooltip
          />
        )}
      </div>

      {/* ── Actions ── */}
      <div className="
        opacity-0 group-hover:opacity-100
        transition-opacity shrink-0
      ">
        <QuickActions task={task} onEdit={() => onEdit(task)} />
      </div>
    </div>
  )
})

function HighlightText({ text, query }) {
  if (!query) return <>{text}</>
  const parts = highlightMatch(text, query)
  return (
    <>
      {parts.map((part, i) =>
        part.highlight ? (
          <mark key={i} className="bg-primary/30 text-primary
                                   rounded px-0.5 not-italic">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  )
}

export default TaskRow