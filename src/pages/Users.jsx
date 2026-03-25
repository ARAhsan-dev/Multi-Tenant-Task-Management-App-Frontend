import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { usersAPI } from '@/api'
import { useAuth } from '@/hooks/useAuth'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { ListRowSkeleton } from '@/components/ui/Skeleton'
import CreateUserModal from '@/components/layout/CreateUserModal'

export default function Users() {
  const { user: currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['tenant-users', currentUser?.tenant_id],
    queryFn: async () => {
      const res = await usersAPI.list()
      return res.data
    },
    enabled: !!currentUser,
    staleTime: 5 * 60 * 1000,
  })

  const users = Array.isArray(data) ? data : []

  const filtered = users.filter((u) => {
    const q = search.toLowerCase()
    return (
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex flex-col h-full overflow-hidden bg-bg-base">

      {/* ── Header ── */}
      <div className="flex items-center justify-between
                      px-6 py-4 border-b border-border-subtle
                      bg-bg-surface shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10
                            flex items-center justify-center
                            border border-primary/20">
              <svg className="w-4 h-4 text-primary"
                   viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth={2}>
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/>
                <path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <h1 className="text-lg font-bold text-text-primary">
              Team Members
            </h1>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            {isLoading ? '...' : `${users.length} member${users.length !== 1 ? 's' : ''} in your workspace`}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Button
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            disabled={!currentUser || isLoading}
          >
            Add Member
          </Button>
        </div>
      </div>

      {/* ── Search bar ── */}
      <div className="px-6 py-3 border-b border-border-subtle bg-bg-surface shrink-0">
        <div className="relative max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"
               viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search by username or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm
                       bg-bg-elevated border border-border-default
                       text-text-primary placeholder:text-text-muted
                       focus:outline-none focus:ring-2 focus:ring-primary/40
                       focus:border-primary/50 transition-all"
          />
        </div>
      </div>

      {/* ── Error ── */}
      {isError && (
        <div className="mx-6 mt-4 px-4 py-3 rounded-xl
                        bg-danger/10 border border-danger/20
                        flex items-center justify-between shrink-0">
          <p className="text-sm text-danger">Failed to load users</p>
          <Button variant="danger" size="xs" onClick={refetch}>Retry</Button>
        </div>
      )}

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto">

        {/* Table header */}
        {!isLoading && filtered.length > 0 && (
          <div className="sticky top-0 z-10
                          flex items-center gap-4 px-6 py-2.5
                          bg-bg-surface border-b border-border-subtle
                          text-xs font-semibold text-text-muted
                          uppercase tracking-wide">
            <div className="w-8 shrink-0" />
            <div className="flex-1">Username</div>
            <div className="hidden sm:block w-56">Email</div>
            <div className="hidden md:block w-24">Role</div>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div>
            {[...Array(6)].map((_, i) => (
              <ListRowSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-bg-elevated
                            flex items-center justify-center
                            border border-border-default">
              <svg className="w-7 h-7 text-text-muted"
                   viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth={1.5}>
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/>
                <path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div className="text-center">
              <p className="text-base font-semibold text-text-primary mb-1">
                {search ? 'No members found' : 'No members yet'}
              </p>
              <p className="text-sm text-text-muted">
                {search ? 'Try a different search term' : 'Invite members to your workspace'}
              </p>
            </div>
            {search && (
              <Button variant="secondary" size="sm" onClick={() => setSearch('')}>
                Clear search
              </Button>
            )}
          </div>
        )}

        {/* User rows */}
        {filtered.map((u) => (
          <UserRow
            key={u.id}
            user={u}
            isCurrentUser={u.id === currentUser?.id}
          />
        ))}
      </div>

      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tenantId={currentUser?.tenant_id}
      />
    </div>
  )
}

// ── User row ────────────────────────────────────────────
function UserRow({ user, isCurrentUser }) {
  const roleLabel = user.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'Member'

  const roleColor = user.role === 'admin'
    ? 'bg-primary/10 text-primary border-primary/20'
    : 'bg-bg-elevated text-text-muted border-border-default'

  return (
    <div className="flex items-center gap-4 px-6 py-3.5
                    border-b border-border-subtle
                    hover:bg-bg-elevated transition-colors">

      {/* Avatar */}
      <div className="w-8 shrink-0">
        <Avatar username={user.username} size="sm" showTooltip />
      </div>

      {/* Username + badge */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-text-primary truncate">
            {user.username}
          </p>
          {isCurrentUser && (
            <span className="px-1.5 py-0.5 rounded-full text-2xs font-semibold
                             bg-success/10 text-success border border-success/20
                             shrink-0">
              You
            </span>
          )}
        </div>
      </div>

      {/* Email */}
      <div className="hidden sm:block w-56 min-w-0 shrink-0">
        <p className="text-sm text-text-muted truncate">{user.email}</p>
      </div>

      {/* Role */}
      <div className="hidden md:block w-24 shrink-0">
        <span className={`inline-flex px-2 py-0.5 rounded-full
                          text-xs font-medium border ${roleColor}`}>
          {roleLabel}
        </span>
      </div>
    </div>
  )
}
