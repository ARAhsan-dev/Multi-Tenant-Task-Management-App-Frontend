import { useRef, useEffect } from 'react'

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search tasks by title or description...',
  autoFocus   = false,
  className   = '',
}) {
  const inputRef = useRef(null)

  // Keyboard shortcut — Cmd/Ctrl + K
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  return (
    <div className={`relative group ${className}`}>
      {/* Search icon */}
      <span className="
        absolute left-3.5 top-1/2 -translate-y-1/2
        text-text-muted group-focus-within:text-primary
        transition-colors pointer-events-none
      ">
        <svg className="w-4 h-4" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35" strokeLinecap="round"/>
        </svg>
      </span>

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="
          w-full pl-10 pr-20 py-2.5 text-sm
          bg-bg-elevated border border-border-default
          rounded-xl text-text-primary placeholder-text-muted
          focus:outline-none focus:border-primary
          focus:ring-1 focus:ring-primary/20
          transition-all duration-200
        "
      />

      {/* Right side */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2
                      flex items-center gap-1.5">
        {value ? (
          /* Clear button */
          <button
            onClick={() => onChange('')}
            className="
              p-1 rounded-md text-text-muted
              hover:text-text-primary hover:bg-bg-overlay
              transition-colors
            "
            aria-label="Clear search"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path d="M18 6 6 18M6 6l12 12"
                    strokeLinecap="round"/>
            </svg>
          </button>
        ) : (
          /* Keyboard shortcut hint */
          <kbd className="
            hidden sm:inline-flex items-center gap-0.5
            px-1.5 py-0.5 rounded text-2xs
            text-text-muted bg-bg-overlay
            border border-border-default
            font-mono
          ">
            ⌘K
          </kbd>
        )}
      </div>
    </div>
  )
}