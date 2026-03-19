import { useState } from 'react'
import { useDeletedTasks, useRestoreTask } from '@/hooks/useTasks'
import { formatDate, getDueDateColor } from '@/utils/dates'
import { StatusBadge, PriorityBadge } from '@/components/tasks/TaskBadge'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { ListRowSkeleton } from '@/components/ui/Skeleton'

export default function Trash() {
  const { data, isLoading, isError, refetch } = useDeletedTasks()
  const { mutate: restoreTask } = useRestoreTask()
  const [restoringId, setRestoringId] = useState(null)

  const tasks = data?.data || []
  const total = data?.total || 0

  const handleRestore = (taskId) => {
    setRestoringId(taskId)
    restoreTask(taskId, {
      onSettled: () => setRestoringId(null),
    })
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-bg-base">

      {/* ── Header ── */}
      <div className="flex items-center justify-between
                      px-6 py-4 border-b border-border-subtle
                      bg-bg-surface shrink-0">
        <div>
          <div className="flex items-center gap-2">
            {/* Trash icon */}
            <div className="w-8 h-8 rounded-xl bg-danger/10
                            flex items-center justify-center
                            border border-danger/20">
              <svg className="w-4 h-4 text-danger"
                   viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth={2}>
                <polyline points="3,6 5,6 21,6"/>
                <path d="M19 6l-1 14a2 2 0 01-2 2H8
                         a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
            </div>
            <h1 className="text-lg font-bold text-text-primary">
              Trash
            </h1>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            {isLoading ? '...' : `${total} deleted task${total !== 1 ? 's' : ''}`}
            {' '}— restore tasks to bring them back
          </p>
        </div>
      </div>

      {/* ── Error ── */}
      {isError && (
        <div className="mx-6 mt-4 px-4 py-3 rounded-xl
                        bg-danger/10 border border-danger/20
                        flex items-center justify-between shrink-0">
          <p className="text-sm text-danger">
            Failed to load deleted tasks
          </p>
          <Button variant="danger" size="xs" onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto">

        {/* List header */}
        {!isLoading && tasks.length > 0 && (
          <div className="sticky top-0 z-10
                          flex items-center gap-4 px-6 py-2.5
                          bg-bg-surface border-b border-border-subtle
                          text-xs font-semibold text-text-muted
                          uppercase tracking-wide">
            <div className="flex-1">Task</div>
            <div className="hidden sm:block w-24">Status</div>
            <div className="hidden md:block w-20">Priority</div>
            <div className="hidden lg:block w-28">Deleted</div>
            <div className="w-8">User</div>
            <div className="w-24 text-right">Actions</div>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div>
            {[...Array(5)].map((_, i) => (
              <ListRowSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center
                          py-24 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-bg-elevated
                            flex items-center justify-center
                            border border-border-default">
              <svg className="w-7 h-7 text-text-muted"
                   viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth={1.5}>
                <polyline points="3,6 5,6 21,6"/>
                <path d="M19 6l-1 14a2 2 0 01-2 2H8
                         a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
            </div>
            <div className="text-center">
              <p className="text-base font-semibold
                            text-text-primary mb-1">
                Trash is empty
              </p>
              <p className="text-sm text-text-muted">
                Deleted tasks will appear here
              </p>
            </div>
          </div>
        )}

        {/* Task rows */}
        {tasks.map((task) => (
          <TrashRow
            key={task.id}
            task={task}
            onRestore={() => handleRestore(task.id)}
            isRestoring={restoringId === task.id}
          />
        ))}
      </div>
    </div>
  )
}

// ── Trash row ──────────────────────────────────────────
function TrashRow({ task, onRestore, isRestoring }) {
  const dueDateColor = getDueDateColor(task.due_date)

  return (
    <div className="
      flex items-center gap-4 px-6 py-3
      border-b border-border-subtle
      hover:bg-bg-elevated transition-colors
      opacity-75 hover:opacity-100
    ">
      {/* Title + description */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary
                      truncate line-through decoration-text-muted">
          {task.title}
        </p>
        {task.description && (
          <p className="text-xs text-text-muted truncate mt-0.5">
            {task.description}
          </p>
        )}
        {/* Labels */}
        {task.labels?.length > 0 && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {task.labels.slice(0, 3).map((l) => (
              <span
                key={l}
                className="px-1.5 py-0.5 rounded-full text-2xs
                           bg-primary/10 text-primary/70
                           border border-primary/20"
              >
                {l}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Status */}
      <div className="hidden sm:block shrink-0">
        <StatusBadge status={task.status} size="sm" />
      </div>

      {/* Priority */}
      <div className="hidden md:block shrink-0">
        <PriorityBadge priority={task.priority} size="sm" />
      </div>

      {/* Deleted at / due date */}
      <div className="hidden lg:block shrink-0 w-28">
        <p className="text-xs text-text-muted">
          Due: <span className={`font-medium ${dueDateColor}`}>
            {formatDate(task.due_date)}
          </span>
        </p>
        <p className="text-xs text-text-muted mt-0.5">
          Updated: {formatDate(task.updated_at)}
        </p>
      </div>

      {/* Assignee */}
      <div className="shrink-0 w-8">
        {task.assignee && (
          <Avatar
            username={task.assignee.username}
            size="sm"
            showTooltip
          />
        )}
      </div>

      {/* Restore button */}
      <div className="shrink-0 w-24 flex justify-end">
        <Button
          variant="success"
          size="xs"
          loading={isRestoring}
          disabled={isRestoring}
          onClick={onRestore}
          icon={
            !isRestoring && (
              <svg className="w-3 h-3" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74
                         2.74L3 8"/>
                <path d="M3 3v5h5" strokeLinecap="round"/>
              </svg>
            )
          }
        >
          {isRestoring ? 'Restoring...' : 'Restore'}
        </Button>
      </div>
    </div>
  )
}