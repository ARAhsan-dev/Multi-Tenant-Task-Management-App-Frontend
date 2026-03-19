import { useState } from 'react'
import { VIEW_MODES, STORAGE_KEYS } from '@/constants'
import Button from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'

export default function Topbar({
  viewMode,
  onViewModeChange,
  onNewTask,
  search,
  onSearchChange,
}) {
  const { tenant } = useAuth()
  const [focused, setFocused]   = useState(false)

  const handleViewChange = (mode) => {
    onViewModeChange(mode)
    localStorage.setItem(STORAGE_KEYS.viewMode, mode)
  }

  return (
    <header className="
      flex items-center gap-4 px-6 py-4
      border-b border-border-subtle bg-bg-surface
      shrink-0
    ">
      {/* ── Title ── */}
      <div className="hidden md:block shrink-0">
        <h1 className="text-lg font-bold text-text-primary">
          Tasks
        </h1>
        {tenant && (
          <p className="text-xs text-text-muted">{tenant.name}</p>
        )}
      </div>

      {/* ── Search ── */}
      <div className={`
        flex-1 max-w-md relative transition-all duration-200
        ${focused ? 'max-w-lg' : ''}
      `}>
        <span className="absolute left-3 top-1/2 -translate-y-1/2
                         text-text-muted pointer-events-none">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35" strokeLinecap="round"/>
          </svg>
        </span>
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="
            w-full pl-10 pr-4 py-2 text-sm
            bg-bg-elevated border border-border-default
            rounded-xl text-text-primary placeholder-text-muted
            focus:outline-none focus:border-primary focus:ring-1
            focus:ring-primary/20 transition-all duration-200
          "
        />
        {search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2
                       text-text-muted hover:text-text-primary
                       transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </div>

      {/* ── View Toggle ── */}
      <div className="flex items-center gap-1 p-1
                      bg-bg-elevated rounded-xl border
                      border-border-default shrink-0">
        <button
          onClick={() => handleViewChange(VIEW_MODES.KANBAN)}
          className={`
            p-1.5 rounded-lg transition-all duration-200
            ${viewMode === VIEW_MODES.KANBAN
              ? 'bg-primary/20 text-primary shadow-glow-sm'
              : 'text-text-muted hover:text-text-primary'
            }
          `}
          title="Kanban view"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth={1.75}>
            <rect x="3"  y="3" width="5" height="18" rx="1"/>
            <rect x="10" y="3" width="5" height="12" rx="1"/>
            <rect x="17" y="3" width="5" height="15" rx="1"/>
          </svg>
        </button>
        <button
          onClick={() => handleViewChange(VIEW_MODES.LIST)}
          className={`
            p-1.5 rounded-lg transition-all duration-200
            ${viewMode === VIEW_MODES.LIST
              ? 'bg-primary/20 text-primary shadow-glow-sm'
              : 'text-text-muted hover:text-text-primary'
            }
          `}
          title="List view"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth={1.75}>
            <line x1="8"  y1="6"  x2="21" y2="6"/>
            <line x1="8"  y1="12" x2="21" y2="12"/>
            <line x1="8"  y1="18" x2="21" y2="18"/>
            <line x1="3"  y1="6"  x2="3.01" y2="6"/>
            <line x1="3"  y1="12" x2="3.01" y2="12"/>
            <line x1="3"  y1="18" x2="3.01" y2="18"/>
          </svg>
        </button>
      </div>

      {/* ── New Task ── */}
      <Button
        onClick={onNewTask}
        size="sm"
        className="shrink-0"
        icon={
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth={2.5}>
            <path d="M12 5v14M5 12h14" strokeLinecap="round"/>
          </svg>
        }
      >
        <span className="hidden sm:inline">New Task</span>
      </Button>
    </header>
  )
}