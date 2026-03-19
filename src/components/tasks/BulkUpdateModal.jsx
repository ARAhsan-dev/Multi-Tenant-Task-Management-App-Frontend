import { useState } from 'react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { useBulkUpdateTasks } from '@/hooks/useTasks'
import { PRIORITY_OPTIONS, STATUS_CONFIG } from '@/constants'

export default function BulkUpdateModal({
  isOpen,
  onClose,
  selectedTasks = [],
  users         = [],
}) {
  const { mutate: bulkUpdate, isPending } = useBulkUpdateTasks()

  const [updates, setUpdates] = useState({
    status:      '',
    priority:    '',
    assignee_id: '',
    due_date:    '',
  })

  const handleChange = (field, value) => {
    setUpdates((p) => ({ ...p, [field]: value }))
  }

  const handleSubmit = () => {
    // Only include fields that were actually changed
    const changedFields = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== '')
    )

    if (Object.keys(changedFields).length === 0) return

    const payload = selectedTasks.map((task) => ({
      task_id: task.id,
      updates: {
        ...changedFields,
        ...(changedFields.assignee_id
          ? { assignee_id: parseInt(changedFields.assignee_id) }
          : {}),
      },
    }))

    bulkUpdate(payload, {
      onSuccess: () => {
        setUpdates({ status: '', priority: '', assignee_id: '', due_date: '' })
        onClose()
      },
    })
  }

  const changedCount = Object.values(updates).filter((v) => v !== '').length

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Bulk Update Tasks"
      size="md"
    >
      <div className="space-y-5">

        {/* Selected tasks summary */}
        <div className="flex items-center gap-2 px-3 py-2.5
                        rounded-xl bg-primary/10 border border-primary/20">
          <svg className="w-4 h-4 text-primary shrink-0"
               viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth={2}>
            <path d="M9 11l3 3L22 4"/>
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5
                     a2 2 0 012-2h11"/>
          </svg>
          <p className="text-sm text-primary font-medium">
            Updating {selectedTasks.length} selected task
            {selectedTasks.length !== 1 ? 's' : ''}
          </p>
        </div>

        <p className="text-xs text-text-muted">
          Only filled fields will be updated.
          Leave fields blank to keep existing values.
        </p>

        {/* ── Fields ── */}
        <div className="space-y-4">

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Status
            </label>
            <div className="relative">
              <select
                value={updates.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="input-base appearance-none
                           [color-scheme:dark] pr-8"
              >
                <option value="">— Keep existing —</option>
                {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                  <option key={val} value={val}>
                    {cfg.label}
                  </option>
                ))}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2
                               pointer-events-none text-text-muted">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path d="m6 9 6 6 6-6" strokeLinecap="round"/>
                </svg>
              </span>
            </div>
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Priority
            </label>
            <div className="flex gap-2">
              {/* Keep existing option */}
              <button
                onClick={() => handleChange('priority', '')}
                className={`
                  flex-1 py-2 rounded-xl text-xs font-medium
                  border transition-all duration-200
                  ${updates.priority === ''
                    ? 'bg-bg-overlay border-border-strong text-text-primary'
                    : 'border-border-default text-text-muted'
                  }
                `}
              >
                Keep
              </button>
              {PRIORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleChange('priority', opt.value)}
                  className={`
                    flex-1 py-2 rounded-xl text-xs font-medium
                    border transition-all duration-200
                    ${updates.priority === opt.value
                      ? 'border-current'
                      : 'border-border-default text-text-muted'
                    }
                  `}
                  style={updates.priority === opt.value ? {
                    backgroundColor: opt.color + '20',
                    color:           opt.color,
                    borderColor:     opt.color + '60',
                  } : {}}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Assignee */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Assignee
            </label>
            <div className="relative">
              <select
                value={updates.assignee_id}
                onChange={(e) =>
                  handleChange('assignee_id', e.target.value)}
                className="input-base appearance-none
                           [color-scheme:dark] pr-8"
              >
                <option value="">— Keep existing —</option>
                {users.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.username}
                  </option>
                ))}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2
                               pointer-events-none text-text-muted">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path d="m6 9 6 6 6-6" strokeLinecap="round"/>
                </svg>
              </span>
            </div>
          </div>

          {/* Due Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Due Date
            </label>
            <input
              type="date"
              value={updates.due_date
                ? updates.due_date.split('T')[0] : ''}
              onChange={(e) =>
                handleChange(
                  'due_date',
                  e.target.value
                    ? new Date(e.target.value).toISOString()
                    : ''
                )
              }
              className="input-base [color-scheme:dark]"
            />
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between
                        pt-2 border-t border-border-subtle">
          <p className="text-xs text-text-muted">
            {changedCount > 0
              ? `${changedCount} field${changedCount !== 1 ? 's' : ''} will be updated`
              : 'No fields selected yet'
            }
          </p>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              loading={isPending}
              disabled={isPending || changedCount === 0}
              onClick={handleSubmit}
            >
              Update {selectedTasks.length} Task
              {selectedTasks.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}