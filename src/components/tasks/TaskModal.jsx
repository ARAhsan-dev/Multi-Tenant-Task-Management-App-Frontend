import { useState, useEffect } from 'react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import DatePicker from '@/components/ui/DatePicker'
import { StatusBadge, PriorityBadge } from './TaskBadge'
import { useCreateTask, useUpdateTask } from '@/hooks/useTasks'
import { validateTask } from '@/utils/validators'
import { PRIORITY_OPTIONS, STATUS_CONFIG } from '@/constants'
import { formatDate } from '@/utils/dates'
import { useAuth } from '@/hooks/useAuth'

const EMPTY_FORM = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  due_date: '',
  assignee_id: '',
  labels: [],
  attachments: [],
}

function buildForm(task, mode, user) {
  if (task && (mode === 'edit' || mode === 'view')) {
    return {
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'medium',
      status: task.status || 'todo',
      due_date: task.due_date ? task.due_date.split('T')[0] : '',
      assignee_id: task.assignee_id ? String(task.assignee_id) : '',
      labels: task.labels || [],
      attachments: task.attachments || [],
    }
  }
  return {
    ...EMPTY_FORM,
    assignee_id: user?.id ? String(user.id) : '',
  }
}

export default function TaskModal({
  isOpen,
  onClose,
  task = null,
  users = [],
  mode = 'create',
}) {
  const { user } = useAuth()
  const { mutate: createTask, isPending: creating } = useCreateTask()
  const { mutate: updateTask, isPending: updating } = useUpdateTask()

  const [form, setForm] = useState(() => buildForm(task, mode, user))
  const [errors, setErrors] = useState({})
  const [labelInput, setLabelInput] = useState('')
  const [viewMode, setViewMode] = useState(mode)

  const isView = viewMode === 'view'
  const isEditing = viewMode === 'edit' || viewMode === 'create'
  const isLoading = creating || updating

  // ── Reset when modal opens ────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setForm(buildForm(task, mode, user))
      setErrors({})
      setViewMode(mode)
      setLabelInput('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  // ── Handlers ─────────────────────────────────────────
  const handleChange = (field, value) => {
    if (field === 'due_date' && value) {
      if (typeof value === 'string') {
        value = value.split('T')[0]
      } else {
        // if Date object
        value = new Date(value).toISOString().split('T')[0]
      }
    }

    setForm((p) => ({ ...p, [field]: value }))

    if (errors[field]) {
      setErrors((p) => ({ ...p, [field]: '' }))
    }
  }

  const addLabel = () => {
    const trimmed = labelInput.trim()
    if (trimmed && !form.labels.includes(trimmed)) {
      handleChange('labels', [...form.labels, trimmed])
    }
    setLabelInput('')
  }

  const removeLabel = (label) => {
    handleChange('labels', form.labels.filter((l) => l !== label))
  }

  const handleSubmit = () => {
    const payload = {
      ...form,
      due_date: form.due_date
        ? form.due_date.split('T')[0]
        : null,
      assignee_id: parseInt(form.assignee_id),
      labels: form.labels.length > 0 ? form.labels : null,
      attachments: form.attachments.length > 0 ? form.attachments : null,
    }

    const { valid, errors: errs } = validateTask(payload)
    if (!valid) { setErrors(errs); return }

    if (mode === 'create') {
      createTask(payload, { onSuccess: onClose })
    } else {
      updateTask({ taskId: task.id, payload }, { onSuccess: onClose })
    }
  }

  const title = mode === 'create'
    ? 'New Task'
    : isView ? 'Task Details' : 'Edit Task'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
      <div className="space-y-5">

        {/* ── View / Edit tab toggle ── */}
        {mode !== 'create' && (
          <div className="flex items-center gap-2 pb-1
                          border-b border-border-subtle">
            {['view', 'edit'].map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium
                  transition-colors capitalize
                  ${viewMode === m
                    ? 'bg-primary/15 text-primary'
                    : 'text-text-muted hover:text-text-primary'
                  }
                `}
              >
                {m}
              </button>
            ))}
          </div>
        )}

        {/* ── VIEW MODE ── */}
        {isView && task && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <h3 className="text-xl font-bold text-text-primary mb-2">
                {task.title}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
              </div>
            </div>

            {task.description && (
              <div className="p-4 rounded-xl bg-bg-elevated
                              border border-border-subtle">
                <p className="text-sm text-text-secondary
                              leading-relaxed whitespace-pre-wrap">
                  {task.description}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Assignee">
                {task.assignee?.username || '—'}
              </InfoRow>
              <InfoRow label="Due Date">
                {formatDate(task.due_date)}
              </InfoRow>
              <InfoRow label="Created">
                {formatDate(task.created_at)}
              </InfoRow>
              <InfoRow label="Last Updated">
                {formatDate(task.updated_at)}
              </InfoRow>
            </div>

            {task.labels?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-text-muted
                              uppercase tracking-wide mb-2">
                  Labels
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {task.labels.map((l) => (
                    <LabelChip key={l} label={l} />
                  ))}
                </div>
              </div>
            )}

            {/* Audit trail */}
            <div className="pt-3 border-t border-border-subtle">
              <p className="text-xs text-text-muted">
                Created by user #{task.created_by}
                {task.updated_by && ` · Updated by user #${task.updated_by}`}
              </p>
            </div>
          </div>
        )}

        {/* ── CREATE / EDIT MODE ── */}
        {isEditing && (
          <div className="space-y-4 animate-fade-in">

            {/* Title */}
            <Input
              label="Title *"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              error={errors.title}
              placeholder="Enter task title..."
              disabled={isLoading}
              autoFocus
            />

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text-secondary">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Add a description..."
                rows={4}
                disabled={isLoading}
                className="input-base resize-none text-sm leading-relaxed"
              />
            </div>

            {/* Priority + Status */}
            <div className="grid grid-cols-2 gap-4">

              {/* Priority */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-secondary">
                  Priority
                </label>
                <div className="flex gap-2">
                  {PRIORITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleChange('priority', opt.value)}
                      disabled={isLoading}
                      className={`
                        flex-1 py-2 rounded-xl text-xs font-medium
                        border transition-all duration-200
                        ${form.priority === opt.value
                          ? 'border-current shadow-sm'
                          : 'border-border-default text-text-muted hover:text-text-primary'
                        }
                      `}
                      style={form.priority === opt.value ? {
                        backgroundColor: opt.color + '20',
                        color: opt.color,
                        borderColor: opt.color + '60',
                      } : {}}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status — edit only */}
              {mode === 'edit' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-text-secondary">
                    Status
                  </label>
                  <div className="relative">
                    <select
                      value={form.status}
                      onChange={(e) => handleChange('status', e.target.value)}
                      disabled={isLoading}
                      className="input-base appearance-none
                                 [color-scheme:dark] pr-8"
                    >
                      {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                        <option key={val} value={val}>
                          {cfg.label}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-3 top-1/2
                                     -translate-y-1/2 pointer-events-none
                                     text-text-muted">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor"
                        strokeWidth={2.5}>
                        <path d="m6 9 6 6 6-6" strokeLinecap="round" />
                      </svg>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Assignee + Due Date */}
            <div className="grid grid-cols-2 gap-4">

              {/* Assignee */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-secondary">
                  Assignee *
                </label>
                <div className="relative">
                  <select
                    value={form.assignee_id}
                    onChange={(e) =>
                      handleChange('assignee_id', e.target.value)}
                    disabled={isLoading}
                    className={`
                      input-base appearance-none [color-scheme:dark] pr-8
                      ${errors.assignee_id ? 'border-danger/50' : ''}
                    `}
                  >
                    <option value="">Select assignee...</option>
                    {users.map((u) => (
                      <option key={u.id} value={String(u.id)}>
                        {u.username}
                      </option>
                    ))}
                  </select>
                  <span className="absolute right-3 top-1/2
                                   -translate-y-1/2 pointer-events-none
                                   text-text-muted">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                      fill="none" stroke="currentColor" strokeWidth={2.5}>
                      <path d="m6 9 6 6 6-6" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
                {errors.assignee_id && (
                  <p className="text-xs text-danger">
                    ⚠ {errors.assignee_id}
                  </p>
                )}
              </div>

              {/* Due Date */}
              <DatePicker
                label="Due Date *"
                value={form.due_date}
                onChange={(v) => handleChange('due_date', v)}
                error={errors.due_date}
                showTime={false}
              />
            </div>

            {/* Labels */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text-secondary">
                Labels
              </label>
              <div className="flex gap-2">
                <input
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addLabel()
                    }
                  }}
                  placeholder="Type a label and press Enter..."
                  className="input-base text-sm flex-1"
                  disabled={isLoading}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={addLabel}
                  disabled={!labelInput.trim() || isLoading}
                >
                  Add
                </Button>
              </div>
              {form.labels.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {form.labels.map((label) => (
                    <LabelChip
                      key={label}
                      label={label}
                      onRemove={() => removeLabel(label)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* ── Footer ── */}
            <div className="flex items-center justify-end gap-3
                            pt-4 border-t border-border-subtle">
              <Button
                variant="ghost"
                type="button"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                loading={isLoading}
                disabled={isLoading}
                onClick={handleSubmit}
              >
                {mode === 'create' ? 'Create Task' : 'Save Changes'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

// ── Helpers ───────────────────────────────────────────
function InfoRow({ label, children }) {
  return (
    <div>
      <p className="text-xs font-medium text-text-muted
                    uppercase tracking-wide mb-1">
        {label}
      </p>
      <div className="text-sm text-text-primary">{children}</div>
    </div>
  )
}

function LabelChip({ label, onRemove }) {
  return (
    <span className="
      inline-flex items-center gap-1.5
      px-2.5 py-1 rounded-full text-xs font-medium
      bg-primary/10 text-primary border border-primary/20
    ">
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="w-3.5 h-3.5 rounded-full
                     flex items-center justify-center
                     hover:bg-primary/20 transition-colors"
        >
          <svg className="w-2.5 h-2.5" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth={3}>
            <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </span>
  )
}