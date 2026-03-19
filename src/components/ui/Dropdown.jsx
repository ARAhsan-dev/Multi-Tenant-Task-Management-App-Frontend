import { useState, useRef, useEffect, useCallback } from 'react'

export default function Dropdown({
  trigger,
  children,
  align     = 'left',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const ref             = useRef(null)

  const close = useCallback(() => setOpen(false), [])

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) close()
    }
    if (open) document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, close])

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') close() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, close])

  const alignClass = {
    left:   'left-0',
    right:  'right-0',
    center: 'left-1/2 -translate-x-1/2',
  }

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      {/* Trigger */}
      <div onClick={() => setOpen((p) => !p)}>
        {trigger}
      </div>

      {/* Menu */}
      {open && (
        <div
          className={`
            absolute z-50 top-full mt-1.5 min-w-40
            glass-elevated rounded-xl border border-border-default
            shadow-card py-1 animate-slide-down
            ${alignClass[align] || alignClass.left}
          `}
        >
          <div onClick={close}>
            {children}
          </div>
        </div>
      )}
    </div>
  )
}

// Item inside dropdown
export function DropdownItem({
  children,
  onClick,
  icon,
  variant   = 'default',
  className = '',
  disabled  = false,
}) {
  const variants = {
    default: 'text-text-secondary hover:text-text-primary hover:bg-bg-overlay',
    danger:  'text-danger hover:bg-danger/10',
    success: 'text-success hover:bg-success/10',
  }

  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`
        w-full flex items-center gap-2.5 px-3 py-2
        text-sm transition-colors duration-150
        disabled:opacity-40 disabled:cursor-not-allowed
        ${variants[variant] || variants.default}
        ${className}
      `}
    >
      {icon && <span className="w-4 h-4 shrink-0">{icon}</span>}
      {children}
    </button>
  )
}

export function DropdownDivider() {
  return <div className="my-1 border-t border-border-subtle" />
}