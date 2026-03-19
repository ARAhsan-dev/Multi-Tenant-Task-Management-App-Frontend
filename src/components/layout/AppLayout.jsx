import { useState, useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import Sidebar from './Sidebar'
import Spinner from '@/components/ui/Spinner'

export default function AppLayout() {
  const { isAuthenticated, loading } = useAuth()
  const navigate                     = useNavigate()
  const [collapsed, setCollapsed]    = useState(false)
  const [mobileOpen, setMobileOpen]  = useState(false)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login', { replace: true })
    }
  }, [isAuthenticated, loading, navigate])

  // Collapse sidebar on small screens automatically
  useEffect(() => {
    const handler = () => {
      if (window.innerWidth < 1024) setCollapsed(true)
      else setCollapsed(false)
    }
    handler()
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center
                      bg-bg-base">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-primary/20
                          flex items-center justify-center
                          shadow-glow animate-pulse-glow">
            <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5
                       a2 2 0 012-2h11"/>
            </svg>
          </div>
          <Spinner size="lg" className="text-primary" />
          <p className="text-sm text-text-muted">Loading TaskFlow...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="flex h-screen bg-bg-base overflow-hidden">

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm
                     lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <div className={`
        fixed inset-y-0 left-0 z-50 lg:relative lg:z-auto
        transition-transform duration-300
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <Sidebar collapsed={collapsed} />
      </div>

      {/* ── Main ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Mobile topbar */}
        <div className="flex items-center gap-3 px-4 py-3
                        border-b border-border-subtle bg-bg-surface
                        lg:hidden shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl text-text-muted
                       hover:text-text-primary hover:bg-bg-elevated
                       transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth={2}>
              <line x1="3" y1="6"  x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <span className="text-sm font-bold text-gradient-primary">
            TaskFlow
          </span>
        </div>

        {/* Sidebar collapse toggle — desktop */}
        <button
          onClick={() => setCollapsed((p) => !p)}
          className="hidden lg:flex absolute bottom-6
                     items-center justify-center
                     w-5 h-10 rounded-r-xl
                     bg-bg-elevated border border-l-0
                     border-border-default
                     text-text-muted hover:text-text-primary
                     hover:bg-bg-overlay transition-all duration-200
                     z-10"
          style={{ left: collapsed ? '64px' : '240px' }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg
            className={`w-3 h-3 transition-transform duration-300
                        ${collapsed ? 'rotate-0' : 'rotate-180'}`}
            viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2.5}
          >
            <path d="M15 18l-6-6 6-6" strokeLinecap="round"
                  strokeLinejoin="round"/>
          </svg>
        </button>

        {/* Page content */}
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  )
}