import { forwardRef } from 'react'

const Input = forwardRef(({
  label,
  error,
  hint,
  icon,
  iconRight,
  size      = 'md',
  className = '',
  containerClassName = '',
  ...props
}, ref) => {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-4 py-3 text-base',
  }

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label className="text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}

      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2
                           text-text-muted pointer-events-none">
            {icon}
          </span>
        )}

        <input
          ref={ref}
          className={`
            w-full bg-bg-elevated border rounded-xl
            text-text-primary placeholder-text-muted
            transition-all duration-200
            focus:outline-none focus:ring-1
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error
              ? 'border-danger/50 focus:border-danger focus:ring-danger/20'
              : 'border-border-default focus:border-primary focus:ring-primary/20'
            }
            ${icon      ? 'pl-10' : ''}
            ${iconRight ? 'pr-10' : ''}
            ${sizes[size] || sizes.md}
            ${className}
          `}
          {...props}
        />

        {iconRight && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2
                           text-text-muted">
            {iconRight}
          </span>
        )}
      </div>

      {error && (
        <p className="text-xs text-danger flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs text-text-muted">{hint}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input