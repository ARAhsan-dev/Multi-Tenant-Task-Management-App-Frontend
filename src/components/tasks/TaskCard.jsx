import { memo } from 'react'
import { Draggable } from '@hello-pangea/dnd'
import Avatar from '@/components/ui/Avatar'
import { StatusBadge, PriorityDot } from './TaskBadge'
import QuickActions from './QuickActions'
import { formatDateShort, getDueDateColor } from '@/utils/dates'
import { truncate, highlightMatch } from '@/utils/strings'

const TaskCard = memo(function TaskCard({
  task,
  index,
  onOpen,
  onEdit,
  searchQuery = '',
  selected        = false,
  onToggleSelect,
}) {
  const dueDateColor = getDueDateColor(task.due_date)

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onOpen(task)}
          className={`
            task-card group mb-2 select-none
            ${snapshot.isDragging
              ? 'shadow-glow rotate-[1deg] scale-[1.02] border-primary/40'
              : ''
            }
            ${selected ? 'border-primary/50 bg-primary/5' : ''}
          `}
          style={provided.draggableProps.style}
        >
          {/* ── Checkbox + Top row ── */}
          <div className="flex items-start gap-2 mb-2.5">

            {/* ✅ Checkbox */}
            <div
              onClick={(e) => {
                e.stopPropagation()
                onToggleSelect?.(task.id)
              }}
              className="mt-0.5 shrink-0"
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

            {/* Title + priority */}
            <div className="flex items-start justify-between
                            gap-2 flex-1 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <PriorityDot priority={task.priority} />
                <h3 className="text-sm font-semibold text-text-primary
                               leading-snug line-clamp-2">
                  <HighlightText text={task.title} query={searchQuery} />
                </h3>
              </div>
              <div className="opacity-0 group-hover:opacity-100
                              transition-opacity shrink-0">
                <QuickActions task={task} onEdit={() => onEdit(task)} />
              </div>
            </div>
          </div>
          {/* ── Description ── */}
          {task.description && (
            <p className="text-xs text-text-muted leading-relaxed
                          line-clamp-2 mb-3">
              <HighlightText
                text={truncate(task.description, 120)}
                query={searchQuery}
              />
            </p>
          )}

          {/* ── Labels ── */}
          {task.labels?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {task.labels.slice(0, 3).map((label) => (
                <span
                  key={label}
                  className="px-2 py-0.5 rounded-full text-2xs
                             font-medium bg-primary/10 text-primary/80
                             border border-primary/20"
                >
                  {label}
                </span>
              ))}
              {task.labels.length > 3 && (
                <span className="px-2 py-0.5 rounded-full text-2xs
                                 text-text-muted bg-bg-overlay">
                  +{task.labels.length - 3}
                </span>
              )}
            </div>
          )}

          {/* ── Bottom row ── */}
          <div className="flex items-center justify-between gap-2">
            <StatusBadge status={task.status} size="sm" />

            <div className="flex items-center gap-2 ml-auto">
              {/* Due date */}
              {task.due_date && (
                <span className={`text-xs font-medium ${dueDateColor}`}>
                  {formatDateShort(task.due_date)}
                </span>
              )}
              {/* Assignee */}
              {task.assignee && (
                <Avatar
                  username={task.assignee.username}
                  size="xs"
                  showTooltip
                />
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  )
})

// Highlight matching search terms
function HighlightText({ text, query }) {
  if (!query) return <>{text}</>
  const parts = highlightMatch(text, query)
  return (
    <>
      {parts.map((part, i) =>
        part.highlight ? (
          <mark
            key={i}
            className="bg-primary/30 text-primary rounded
                       px-0.5 not-italic"
          >
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  )
}

export default TaskCard