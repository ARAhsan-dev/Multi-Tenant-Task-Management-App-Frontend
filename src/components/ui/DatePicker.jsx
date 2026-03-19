import { forwardRef } from 'react'
import { toInputDateTime } from '@/utils/dates'

const DatePicker = forwardRef(({
  label,
  error,
  value,
  onChange,
  min,
  className = '',
  ...props
}, ref) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <input
        ref={ref}
        type="datetime-local"
        value={value ? toInputDateTime(value) : ''}
        min={min || toInputDateTime(new Date().toISOString())}
        onChange={(e) => onChange(e.target.value
          ? new Date(e.target.value).toISOString()
          : null
        )}
        className={`
          input-base
          [color-scheme:dark]
          ${error
            ? 'border-danger/50 focus:border-danger focus:ring-danger/20'
            : ''
          }
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-xs text-danger">⚠ {error}</p>
      )}
    </div>
  )
})

DatePicker.displayName = 'DatePicker'
export default DatePicker