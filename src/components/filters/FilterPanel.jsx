import { PRIORITY_OPTIONS, STATUS_CONFIG } from '@/constants'
import Button from '@/components/ui/Button'
import DatePicker from '@/components/ui/DatePicker'

const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
  color: cfg.color,
}))

export default function FilterPanel({
  filters,
  onFilterChange,
  onReset,
  users        = [],
  activeCount  = 0,
  className    = '',
}) {
  const hasFilters = activeCount > 0

  return (
    <div className={`
      glass rounded-2xl border border-border-subtle
      p-4 space-y-4 animate-slide-down
      ${className}
    `}>

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth={2}>
            <polygon points="22,3 2,3 10,12.46 10,19 14,21
                             14,12.46"/>
          </svg>
          <span className="text-sm font-semibold text-text-primary">
            Filters
          </span>
          {hasFilters && (
            <span className="
              inline-flex items-center justify-center
              w-5 h-5 rounded-full text-2xs font-bold
              bg-primary/20 text-primary
            ">
              {activeCount}
            </span>
          )}
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="xs"
            onClick={onReset}
            className="text-text-muted hover:text-danger"
          >
            Clear all
          </Button>
        )}
      </div>

      {/* ── Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
                      gap-3">

        {/* Status */}
        <FilterSelect
          label="Status"
          value={filters.status}
          onChange={(v) => onFilterChange('status', v)}
          options={STATUS_OPTIONS}
          placeholder="All statuses"
          renderOption={(opt) => (
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: opt.color }}
              />
              {opt.label}
            </div>
          )}
        />

        {/* Priority */}
        <FilterSelect
          label="Priority"
          value={filters.priority}
          onChange={(v) => onFilterChange('priority', v)}
          options={PRIORITY_OPTIONS}
          placeholder="All priorities"
          renderOption={(opt) => (
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: opt.color }}
              />
              {opt.label}
            </div>
          )}
        />

        {/* Assignee */}
        <FilterSelect
          label="Assignee"
          value={filters.assignee_id}
          onChange={(v) => onFilterChange('assignee_id', v)}
          options={users.map((u) => ({
            value: String(u.id),
            label: u.username,
          }))}
          placeholder="All assignees"
        />

        {/* Due Date Range */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-text-muted
                            uppercase tracking-wide">
            Due Date Range
          </label>
          <div className="flex flex-col gap-1.5">
            <input
              type="date"
              value={filters.due_start
                ? filters.due_start.split('T')[0] : ''}
              onChange={(e) => onFilterChange(
                'due_start',
                e.target.value
                  ? new Date(e.target.value).toISOString()
                  : ''
              )}
              className="input-base text-xs py-1.5 [color-scheme:dark]"
              placeholder="Start date"
            />
            <input
              type="date"
              value={filters.due_end
                ? filters.due_end.split('T')[0] : ''}
              onChange={(e) => onFilterChange(
                'due_end',
                e.target.value
                  ? new Date(e.target.value).toISOString()
                  : ''
              )}
              className="input-base text-xs py-1.5 [color-scheme:dark]"
              placeholder="End date"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Reusable filter select ─────────────────────────────
function FilterSelect({
  label,
  value,
  onChange,
  options      = [],
  placeholder  = 'All'
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-text-muted
                        uppercase tracking-wide">
        {label}
      </label>
      <div className="relative">
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="
            w-full input-base text-sm py-2 pr-8
            appearance-none cursor-pointer
            [color-scheme:dark]
          "
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {/* Chevron */}
        <span className="absolute right-3 top-1/2 -translate-y-1/2
                         pointer-events-none text-text-muted">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="m6 9 6 6 6-6" strokeLinecap="round"
                  strokeLinejoin="round"/>
          </svg>
        </span>
      </div>
    </div>
  )
}