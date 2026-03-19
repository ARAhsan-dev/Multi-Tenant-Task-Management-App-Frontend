import { useState } from 'react'
import { STATUS_TRANSITIONS, STATUS_CONFIG } from '@/constants'
import { useUpdateTask, useDeleteTask } from '@/hooks/useTasks'
import Dropdown, { DropdownItem, DropdownDivider } from '@/components/ui/Dropdown'
import Tooltip from '@/components/ui/Tooltip'

export default function QuickActions({ task, onEdit }) {
  const { mutate: updateTask } = useUpdateTask()
  const { mutate: deleteTask } = useDeleteTask()
  const [deleting, setDeleting] = useState(false)

  const nextStatuses = STATUS_TRANSITIONS[task.status] || []

  const handleStatusChange = (newStatus) => {
    updateTask({ taskId: task.id, payload: { status: newStatus } })
  }

  const handleDelete = () => {
    setDeleting(true)
    deleteTask(task.id, {
      onSettled: () => setDeleting(false),
    })
  }

  return (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>

      {/* Quick status transitions */}
      {nextStatuses.map((nextStatus) => {
        const cfg = STATUS_CONFIG[nextStatus]
        return (
          <Tooltip key={nextStatus} content={`Move to ${cfg.label}`}>
            <button
              onClick={() => handleStatusChange(nextStatus)}
              className="p-1 rounded-lg text-text-muted
                         hover:text-text-primary hover:bg-bg-overlay
                         transition-all duration-150"
              style={{ '--hover-color': cfg.color }}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M5 12h14M12 5l7 7-7 7"
                      strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </Tooltip>
        )
      })}

      {/* More actions dropdown */}
      <Dropdown
        align="right"
        trigger={
          <button
            className="p-1 rounded-lg text-text-muted
                       hover:text-text-primary hover:bg-bg-overlay
                       transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="5"  r="1" fill="currentColor"/>
              <circle cx="12" cy="12" r="1" fill="currentColor"/>
              <circle cx="12" cy="19" r="1" fill="currentColor"/>
            </svg>
          </button>
        }
      >
        <DropdownItem
          onClick={onEdit}
          icon={
            <svg viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth={2}>
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002
                       2h14a2 2 0 002-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4
                       1 1-4 9.5-9.5z"/>
            </svg>
          }
        >
          Edit task
        </DropdownItem>

        <DropdownDivider />

        <DropdownItem
          onClick={handleDelete}
          variant="danger"
          disabled={deleting}
          icon={
            <svg viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth={2}>
              <polyline points="3,6 5,6 21,6"/>
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0
                       01-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
            </svg>
          }
        >
          {deleting ? 'Deleting...' : 'Delete task'}
        </DropdownItem>
      </Dropdown>
    </div>
  )
}