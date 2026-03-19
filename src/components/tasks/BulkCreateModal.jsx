import { useState } from 'react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import DatePicker from '@/components/ui/DatePicker'
import { useBulkCreateTasks } from '@/hooks/useTasks'
import { PRIORITY_OPTIONS, STATUS_CONFIG } from '@/constants'

const EMPTY_ROW = {
  title:       '',
  description: '',
  priority:    'medium',
  status:      'todo',
  due_date:    '',
  assignee_id: '',
  labels:      null,
  attachments: null,
}

export default function BulkCreateModal({
  isOpen,
  onClose,
  users = [],
}) {
  const { mutate: bulkCreate, isPending } = useBulkCreateTasks()
  const [rows,   setRows]   = useState([{ ...EMPTY_ROW }, { ...EMPTY_ROW }])
  const [errors, setErrors] = useState({})

  const addRow = () => {
    setRows((p) => [...p, { ...EMPTY_ROW }])
  }

  const removeRow = (index) => {
    if (rows.length === 1) return
    setRows((p) => p.filter((_, i) => i !== index))
  }

  const updateRow = (index, field, value) => {
    setRows((p) => p.map((row, i) =>
      i === index ? { ...row, [field]: value } : row
    ))
    // Clear error for this field
    if (errors[`${index}-${field}`]) {
      setErrors((p) => {
        const next = { ...p }
        delete next[`${index}-${field}`]
        return next
      })
    }
  }

  const validate = () => {
    const errs = {}
    rows.forEach((row, i) => {
      if (!row.title.trim())   errs[`${i}-title`]       = 'Required'
      if (!row.due_date)       errs[`${i}-due_date`]    = 'Required'
      if (!row.assignee_id)    errs[`${i}-assignee_id`] = 'Required'
    })
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return

    const tasks = rows.map((row) => ({
      ...row,
      assignee_id: parseInt(row.assignee_id),
    }))

    bulkCreate(tasks, {
      onSuccess: () => {
        setRows([{ ...EMPTY_ROW }, { ...EMPTY_ROW }])
        setErrors({})
        onClose()
      },
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Bulk Create Tasks"
      size="full"
    >
      <div className="space-y-4">
        <p className="text-sm text-text-muted">
          Fill in the rows below to create multiple tasks at once.
          All rows with a title, assignee and due date are required.
        </p>

        {/* ── Table header ── */}
        <div className="grid gap-2 text-xs font-semibold
                        text-text-muted uppercase tracking-wide
                        px-1 hidden md:grid"
             style={{ gridTemplateColumns: '2fr 2fr 1fr 1fr 1.5fr 1.5fr auto' }}>
          <span>Title *</span>
          <span>Description</span>
          <span>Priority</span>
          <span>Status</span>
          <span>Assignee *</span>
          <span>Due Date *</span>
          <span />
        </div>

        {/* ── Rows ── */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {rows.map((row, index) => (
            <div
              key={index}
              className="
                grid gap-2 p-3 rounded-xl
                bg-bg-elevated border border-border-default
                items-start
              "
              style={{ gridTemplateColumns: '2fr 2fr 1fr 1fr 1.5fr 1.5fr auto' }}
            >
              {/* Title */}
              <div>
                <input
                  value={row.title}
                  onChange={(e) => updateRow(index, 'title', e.target.value)}
                  placeholder="Task title..."
                  className={`
                    input-base text-sm py-2
                    ${errors[`${index}-title`]
                      ? 'border-danger/50' : ''}
                  `}
                />
                {errors[`${index}-title`] && (
                  <p className="text-2xs text-danger mt-0.5">
                    ⚠ {errors[`${index}-title`]}
                  </p>
                )}
              </div>

              {/* Description */}
              <input
                value={row.description}
                onChange={(e) =>
                  updateRow(index, 'description', e.target.value)}
                placeholder="Description..."
                className="input-base text-sm py-2"
              />

              {/* Priority */}
              <select
                value={row.priority}
                onChange={(e) =>
                  updateRow(index, 'priority', e.target.value)}
                className="input-base text-sm py-2 appearance-none
                           [color-scheme:dark]"
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {/* Status */}
              <select
                value={row.status}
                onChange={(e) =>
                  updateRow(index, 'status', e.target.value)}
                className="input-base text-sm py-2 appearance-none
                           [color-scheme:dark]"
              >
                {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                  <option key={val} value={val}>
                    {cfg.label}
                  </option>
                ))}
              </select>

              {/* Assignee */}
              <div>
                <select
                  value={row.assignee_id}
                  onChange={(e) =>
                    updateRow(index, 'assignee_id', e.target.value)}
                  className={`
                    input-base text-sm py-2 appearance-none
                    [color-scheme:dark]
                    ${errors[`${index}-assignee_id`]
                      ? 'border-danger/50' : ''}
                  `}
                >
                  <option value="">Assignee...</option>
                  {users.map((u) => (
                    <option key={u.id} value={String(u.id)}>
                      {u.username}
                    </option>
                  ))}
                </select>
                {errors[`${index}-assignee_id`] && (
                  <p className="text-2xs text-danger mt-0.5">
                    ⚠ {errors[`${index}-assignee_id`]}
                  </p>
                )}
              </div>

              {/* Due Date */}
              <div>
                <input
                  type="date"
                  value={row.due_date
                    ? row.due_date.split('T')[0] : ''}
                  onChange={(e) =>
                    updateRow(
                      index,
                      'due_date',
                      e.target.value
                        ? new Date(e.target.value).toISOString()
                        : ''
                    )
                  }
                  className={`
                    input-base text-sm py-2 [color-scheme:dark]
                    ${errors[`${index}-due_date`]
                      ? 'border-danger/50' : ''}
                  `}
                />
                {errors[`${index}-due_date`] && (
                  <p className="text-2xs text-danger mt-0.5">
                    ⚠ {errors[`${index}-due_date`]}
                  </p>
                )}
              </div>

              {/* Remove row */}
              <button
                onClick={() => removeRow(index)}
                disabled={rows.length === 1}
                className="
                  p-2 rounded-lg text-text-muted
                  hover:text-danger hover:bg-danger/10
                  transition-colors disabled:opacity-30
                  disabled:cursor-not-allowed mt-0.5
                "
                title="Remove row"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M18 6 6 18M6 6l12 12"
                        strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* ── Add row ── */}
        <button
          onClick={addRow}
          className="
            w-full py-2.5 rounded-xl border-2 border-dashed
            border-border-default text-text-muted text-sm
            hover:border-primary/40 hover:text-primary
            transition-all duration-200 flex items-center
            justify-center gap-2
          "
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M12 5v14M5 12h14" strokeLinecap="round"/>
          </svg>
          Add another row
        </button>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between
                        pt-2 border-t border-border-subtle">
          <p className="text-xs text-text-muted">
            {rows.length} task{rows.length !== 1 ? 's' : ''} to create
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
              disabled={isPending}
              onClick={handleSubmit}
            >
              Create {rows.length} Task{rows.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}