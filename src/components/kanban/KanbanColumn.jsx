import { Droppable } from '@hello-pangea/dnd'
import TaskCard from '@/components/tasks/TaskCard'
import { TaskCardSkeleton } from '@/components/ui/Skeleton'
import { STATUS_CONFIG } from '@/constants'
import { pluralize } from '@/utils/strings'

export default function KanbanColumn({
  status,
  tasks       = [],
  loading     = false,
  onOpenTask,
  onEditTask,
  searchQuery = '',
  selectedIds    = new Set(),
  onToggleSelect,
}) {
  const cfg   = STATUS_CONFIG[status]
  const count = tasks.length

  return (
    // ✅ h-full + flex col so column stretches full height
    <div className="flex flex-col min-w-72 w-full h-full">

      {/* ── Column Header ── */}
      <div className="flex items-center gap-2.5 mb-3 px-1 shrink-0">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{
            backgroundColor: cfg.color,
            boxShadow:       `0 0 8px ${cfg.color}60`,
          }}
        />
        <h2 className="text-sm font-semibold text-text-primary">
          {cfg.label}
        </h2>
        <span
          className="ml-auto inline-flex items-center justify-center
                     min-w-5 h-5 px-1.5 rounded-full text-2xs font-bold"
          style={{
            backgroundColor: cfg.color + '20',
            color:           cfg.color,
          }}
        >
          {count}
        </span>
      </div>

      {/* ── Droppable area ── */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              kanban-column flex-1
              overflow-y-auto overflow-x-hidden
              no-scrollbar
              transition-all duration-200
              ${snapshot.isDraggingOver ? 'drag-over' : ''}
            `}
            style={{
              // ✅ Tasks scroll inside column, never overflow
              minHeight:   '200px',
              maxHeight:   'calc(100vh - 220px)',
              borderColor: snapshot.isDraggingOver
                ? cfg.color + '40'
                : undefined,
            }}
          >
            {/* Loading skeletons */}
            {loading && (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <TaskCardSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && count === 0 && !snapshot.isDraggingOver && (
              <div className="flex flex-col items-center justify-center
                              h-32 gap-2 opacity-40">
                <div
                  className="w-8 h-8 rounded-xl flex items-center
                             justify-center"
                  style={{ backgroundColor: cfg.color + '15' }}
                >
                  <svg
                    className="w-4 h-4"
                    style={{ color: cfg.color }}
                    viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth={1.5}
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <line x1="3"  y1="9"  x2="21" y2="9"/>
                    <line x1="9"  y1="21" x2="9"  y2="9"/>
                  </svg>
                </div>
                <p className="text-xs text-text-muted text-center">
                  No {cfg.label.toLowerCase()} tasks
                </p>
              </div>
            )}

            {/* Drag-over hint when empty */}
            {!loading && count === 0 && snapshot.isDraggingOver && (
              <div
                className="flex items-center justify-center
                           h-20 rounded-xl border-2 border-dashed
                           transition-colors"
                style={{ borderColor: cfg.color + '60' }}
              >
                <p className="text-xs font-medium"
                   style={{ color: cfg.color }}>
                  Drop here
                </p>
              </div>
            )}

            {/* Task cards */}
            {!loading && tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onOpen={onOpenTask}
                onEdit={onEditTask}
                searchQuery={searchQuery}
                selected={selectedIds.has(task.id)}
                onToggleSelect={onToggleSelect}
              />
            ))}

            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {/* ── Column footer ── */}
      {!loading && count > 0 && (
        <p className="text-xs text-text-muted text-center
                      mt-2 px-1 shrink-0">
          {pluralize('task', count)}
        </p>
      )}
    </div>
  )
}