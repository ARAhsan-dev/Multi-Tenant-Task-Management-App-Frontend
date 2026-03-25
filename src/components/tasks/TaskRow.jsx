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
        group flex items-center gap-3 px-3 py-3.5
        border-b border-border-subtle/50 hover:border-border-subtle
        cursor-pointer transition-all duration-200
        ${selected
          ? 'bg-primary/5 border-primary/20 shadow-sm ring-1 ring-primary/20'
          : 'hover:bg-bg-elevated/50 hover:shadow-sm'
        }
      `}
    >
      {/* ── Selectors ── */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Checkbox */}
        <div
          className="w-5 h-5 rounded-lg border-2 flex items-center justify-center
                     transition-all duration-200 cursor-pointer
                     shrink-0
                     ${selected
                       ? 'bg-primary border-primary shadow-md'
                       : 'border-border-subtle hover:border-primary/60 hover:shadow-sm'
                     }"
          onClick={(e) => {
            e.stopPropagation()
            onToggleSelect?.(task.id)
          }}
        >
          {selected && (
            <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="m20 6-8.11 7L9 10l-5 5"/>
            </svg>
          )}
        </div>

        {/* Priority Indicator */}
        <div className="w-2.5 h-2.5 rounded-full shadow-sm shrink-0" 
             style={{
               backgroundColor:
                 task.priority === 'high'   ? '#EF4444' :
                 task.priority === 'medium' ? '#F59E0B' : '#10B981'
             }} />
      </div>

      {/* ── Content ── */}
      <div className="flex-1 min-w-0 max-w-[min(65%,18rem)]">
        <div className="truncate">
          <p className="text-sm font-semibold text-text-primary leading-tight truncate">
            <HighlightText text={task.title} query={searchQuery} />
          </p>
        </div>
        {task.description && (
          <p className="text-xs text-text-muted leading-tight truncate mt-1 max-h-5 overflow-hidden">
            <HighlightText text={truncate(task.description, 65)} query={searchQuery} />
          </p>
        )}
      </div>

      {/* ── Metadata ── */}
      <div className="flex items-center gap-2 shrink-0 ml-4">
        {/* Status */}
        <div className="hidden sm:block">
          <StatusBadge status={task.status} size="xs" />
        </div>

        {/* Priority Badge */}
        <div className="hidden md:block">
          <PriorityBadge priority={task.priority} size="xs" />
        </div>

        {/* Due Date */}
        <div className="hidden lg:block min-w-[3.25rem] text-right">
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${dueDateColor} whitespace-nowrap`}>
            {formatDateShort(task.due_date)}
          </span>
        </div>
      </div>

      {/* ── Assignee & Actions ── */}
      <div className="flex items-center gap-2 shrink-0 ml-auto">
        {/* Assignee */}
        {task.assignee && (
          <Avatar 
            username={task.assignee.username}
            size="xs" 
            showTooltip
            className="ring-1 ring-bg-surface/50 shadow-sm"
          />
        )}
        
        {/* Quick Actions - Always visible */}
        <div className="opacity-60 group-hover:opacity-100 transition-all duration-200 flex-shrink-0">
          <QuickActions 
            task={task} 
            onEdit={() => onEdit(task)}
            size="xs"
          />
        </div>
      </div>
    </div>
  )
})

function HighlightText({ text, query }) {
  if (!query) return <>{text}</>
  const parts = highlightMatch(text, query)
  return (
    <span className="inline">
      {parts.map((part, i) =>
        part.highlight ? (
          <mark key={i} 
                className="bg-primary/20 text-primary font-semibold
                           rounded-[3px] px-1 leading-none not-italic shadow-sm">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </span>
  )
}

export default TaskRow