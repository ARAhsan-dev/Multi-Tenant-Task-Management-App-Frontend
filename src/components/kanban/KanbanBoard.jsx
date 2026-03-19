import { useState, useCallback } from 'react'
import { DragDropContext } from '@hello-pangea/dnd'
import KanbanColumn from './KanbanColumn'
import { STATUS_COLUMNS, STATUS_TRANSITIONS } from '@/constants'
import { useUpdateTask } from '@/hooks/useTasks'

export default function KanbanBoard({
  tasks = [],
  loading = false,
  onOpenTask,
  onEditTask,
  searchQuery = '',
  selectedIds  = new Set(),
  onToggleSelect,
}) {
  const { mutate: updateTask } = useUpdateTask()
  const [localTasks, setLocalTasks] = useState(null)

  // Use local tasks for optimistic updates, fall back to server tasks
  const displayTasks = localTasks || tasks

  // Group tasks by status
  const tasksByStatus = STATUS_COLUMNS.reduce((acc, status) => {
    acc[status] = displayTasks.filter((t) => t.status === status)
    return acc
  }, {})

  const onDragEnd = useCallback((result) => {
    const { source, destination, draggableId } = result

    // Dropped outside any column
    if (!destination) return

    // Dropped in same position
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) return

    const taskId = parseInt(draggableId)
    const newStatus = destination.droppableId
    const oldStatus = source.droppableId
    const task = displayTasks.find((t) => t.id === taskId)

    if (!task) return

    // Validate status transition
    const allowed = STATUS_TRANSITIONS[oldStatus] || []
    if (newStatus !== oldStatus && !allowed.includes(newStatus)) {
      // Flash invalid drop — show feedback
      return
    }

    // ── Optimistic update ──────────────────────────────
    const updated = displayTasks.map((t) =>
      t.id === taskId ? { ...t, status: newStatus } : t
    )

    // Reorder within same column
    if (newStatus === oldStatus) {
      const col = [...updated.filter((t) => t.status === newStatus)]
      const [moved] = col.splice(source.index, 1)
      col.splice(destination.index, 0, moved)
      setLocalTasks(
        updated.map((t) =>
          t.status === newStatus
            ? col.find((c) => c.id === t.id) || t
            : t
        )
      )
      return // No API call needed for reorder within same column
    }

    setLocalTasks(updated)

    // ── API call ──────────────────────────────────────
    updateTask(
      { taskId, payload: { status: newStatus } },
      {
        onError: () => {
          // Rollback optimistic update on error
          setLocalTasks(null)
        },
        onSuccess: () => {
          // Clear local state — let server state take over
          setLocalTasks(null)
        },
      }
    )
  }, [displayTasks, updateTask])

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      {/* ✅ h-full so columns fill the board height */}
      <div className="flex gap-4 h-full pb-4 px-1 no-scrollbar">
        {STATUS_COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            loading={loading}
            onOpenTask={onOpenTask}
            onEditTask={onEditTask}
            searchQuery={searchQuery}
            selectedIds={selectedIds}
            onToggleSelect={onToggleSelect}
          />
        ))}
      </div>
    </DragDropContext>
  )
}