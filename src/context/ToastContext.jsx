import { useState, useCallback } from 'react'
import { ToastContext } from '@/context/ToastContextDef'

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback(({
    message,
    type     = 'info',  // 'success' | 'error' | 'warning' | 'info'
    duration = 4000,
  }) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type, duration }])

    // Auto remove after duration
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duration)

    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // ✅ Convenience methods
  const toast = {
    success: (message, duration)  => addToast({ message, type: 'success', duration }),
    error:   (message, duration)  => addToast({ message, type: 'error',   duration }),
    warning: (message, duration)  => addToast({ message, type: 'warning', duration }),
    info:    (message, duration)  => addToast({ message, type: 'info',    duration }),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}


// ── Toast Container ────────────────────────────────────
function ToastContainer({ toasts, onRemove }) {
  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-[9999]
                    flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onRemove={onRemove}
        />
      ))}
    </div>
  )
}

// ── Toast Item ─────────────────────────────────────────
function ToastItem({ toast, onRemove }) {
  const configs = {
    success: {
      bg:     'bg-success/10 border-success/30',
      text:   'text-success',
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="M22 11.08V12a10 10 0 11-5.93-9.14"
                strokeLinecap="round"/>
          <polyline points="22,4 12,14.01 9,11.01"/>
        </svg>
      ),
    },
    error: {
      bg:     'bg-danger/10 border-danger/30',
      text:   'text-danger',
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2.5}>
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
      ),
    },
    warning: {
      bg:     'bg-warning/10 border-warning/30',
      text:   'text-warning',
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71
                   3h16.94a2 2 0 001.71-3L13.71
                   3.86a2 2 0 00-3.42 0z"/>
          <line x1="12" y1="9"  x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      ),
    },
    info: {
      bg:     'bg-info/10 border-info/30',
      text:   'text-info',
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2.5}>
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8"  x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      ),
    },
  }

  const cfg = configs[toast.type] || configs.info

  return (
    <div
      className={`
        pointer-events-auto
        flex items-start gap-3 px-4 py-3
        rounded-xl border shadow-card
        backdrop-blur-sm min-w-72 max-w-sm
        animate-slide-down
        glass-elevated
        ${cfg.bg}
      `}
    >
      {/* Icon */}
      <span className={`mt-0.5 ${cfg.text}`}>
        {cfg.icon}
      </span>

      {/* Message */}
      <p className={`text-sm font-medium flex-1 ${cfg.text}`}>
        {toast.message}
      </p>

      {/* Close */}
      <button
        onClick={() => onRemove(toast.id)}
        className={`
          shrink-0 p-0.5 rounded-md
          opacity-60 hover:opacity-100
          transition-opacity ${cfg.text}
        `}
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="M18 6 6 18M6 6l12 12"
                strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  )
}