import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import Avatar from '@/components/ui/Avatar'
import Tooltip from '@/components/ui/Tooltip'
import { truncateUsername } from '../../utils/strings'
import EditProfileModal from './EditProfileModal'
import { useToast } from '@/hooks/useToast'

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={1.5}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    to: '/users',
    label: 'Team',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={1.5}>
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
  },
  {
    to: '/trash',
    label: 'Trash',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={1.5}>
        <polyline points="3,6 5,6 21,6" />
        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
        <path d="M10 11v6M14 11v6" />
        <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
      </svg>
    ),
  },
]

export default function Sidebar({ collapsed = false }) {
  const { user, tenant, logout } = useAuth()
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const toast = useToast()

  const handleLogout = () => {
    logout()
    toast.info('You have been logged out')
    navigate('/login')
  }

  return (
    <>
      <aside
        className={`
          flex flex-col h-full
          border-r border-border-subtle
          bg-bg-surface transition-all duration-300
          ${collapsed ? 'w-16' : 'w-60'}
        `}
      >
        {/* ── Logo ── */}
        <div className={`
          flex items-center gap-3 px-4 py-5
          ${collapsed ? 'justify-center px-0' : ''}
        `}>
          <img src="/logo.svg" alt="TaskFlow Logo" className="w-10 h-10" />

          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-text-primary
                          text-gradient-primary truncate">
                TaskFlow
              </p>
              {tenant && (
                <p className="text-xs text-text-muted truncate">
                  {tenant.name}
                </p>
              )}
            </div>
          )}
        </div>

        {/* ── Nav ── */}
        <nav className="flex-1 px-2 py-4 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <Tooltip
              key={item.to}
              content={collapsed ? item.label : ''}
              position="right"
            >
              <NavLink
                to={item.to}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5
                  rounded-xl text-sm font-medium
                  transition-all duration-200 w-full
                  ${collapsed ? 'justify-center' : ''}
                  ${isActive
                    ? 'bg-primary/15 text-primary shadow-glow-sm border border-primary/20'
                    : 'text-text-muted hover:text-text-primary hover:bg-bg-elevated'
                  }
                `}
              >
                <span className="shrink-0">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </Tooltip>
          ))}
        </nav>

        {/* ── User ── */}
        <div className="px-2 py-4">
          {/* Profile section - clickable for edit */}
          <Tooltip content={collapsed ? user?.username : 'Edit profile'} position="right">
            <div
              onClick={() => setEditOpen(true)}
              className={`
                flex items-center gap-3 px-2 py-2 mb-2
                rounded-xl hover:bg-bg-elevated
                transition-colors cursor-pointer group
                ${collapsed ? 'justify-center' : ''}
              `}
            >
              <Avatar username={user?.username} size="sm" />
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-display font-semibold
                    text-text-primary truncate tracking-wide">
                    {truncateUsername(user?.username)}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {user?.email}
                  </p>
                </div>
              )}
            </div>
          </Tooltip>

          {/* Logout button - always visible when expanded */}
          {!collapsed && (
            <Tooltip content="Logout" position="right">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5
                          rounded-xl text-sm font-medium text-text-muted
                          hover:text-danger hover:bg-danger/10
                          transition-all duration-200"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                  <polyline points="16,17 21,12 16,7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Logout
              </button>
            </Tooltip>
          )}

          {/* Collapsed logout button */}
          {collapsed && (
            <Tooltip content="Logout" position="right">
              <button
                onClick={handleLogout}
                className="w-full flex justify-center p-2 mt-1
                          rounded-xl text-text-muted
                          hover:text-danger hover:bg-danger/10
                          transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                  <polyline points="16,17 21,12 16,7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </button>
            </Tooltip>
          )}
        </div>
      </aside>

      {/* Edit profile modal */}
      <EditProfileModal isOpen={editOpen} onClose={() => setEditOpen(false)} />
    </>
  )
}