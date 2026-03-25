import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersAPI } from '@/api'
import { useAuth } from '@/hooks/useAuth'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'

export default function EditUser() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user: currentUser } = useAuth()

  // ── Fetch user ────────────────────────────────────────
  const { data: userData, isLoading, isError } = useQuery({
    queryKey: ['user', id],
    queryFn: () => usersAPI.get(id).then((r) => r.data),
    enabled: !!id,
  })

  // ── Form state ───────────────────────────────────────
  const [form, setForm] = useState({
    username: '',
    email: '',
    role: '',
  })
  const [dirty, setDirty] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    if (userData) {
      const timer = setTimeout(() => {
      setForm({
        username: userData.username || '',
        email:    userData.email    || '',
        role:     userData.role     || 'member',
      })
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [userData])

  const setField = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }))
    setDirty(true)
    setSuccessMsg('')
  }

  // ── Mutation ─────────────────────────────────────────
  const { mutate: updateUser, isPending, isError: mutError, error } = useMutation({
    mutationFn: (payload) => usersAPI.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] })
      queryClient.invalidateQueries({ queryKey: ['tenant-users'] })
      setDirty(false)
      setSuccessMsg('User updated successfully!')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {}
    if (form.username !== userData?.username) payload.username = form.username
    if (form.email    !== userData?.email)    payload.email    = form.email
    if (form.role     !== userData?.role)     payload.role     = form.role
    if (Object.keys(payload).length === 0) return
    updateUser(payload)
  }

  // ── Loading / error states ────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-bg-base">
        <PageHeader onBack={() => navigate('/users')} />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="w-8 h-8 rounded-full border-2
                             border-primary border-r-transparent
                             animate-spin" />
            <p className="text-sm text-text-muted">Loading user…</p>
          </div>
        </div>
      </div>
    )
  }

  if (isError || !userData) {
    return (
      <div className="flex flex-col h-full bg-bg-base">
        <PageHeader onBack={() => navigate('/users')} />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-base font-semibold text-text-primary mb-1">
              User not found
            </p>
            <p className="text-sm text-text-muted mb-4">
              This user doesn't exist or you don't have access.
            </p>
            <Button variant="secondary" onClick={() => navigate('/users')}>
              Back to Users
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const isOwn = id === String(currentUser?.id)

  return (
    <div className="flex flex-col h-full overflow-hidden bg-bg-base">

      {/* ── Header ── */}
      <div className="flex items-center justify-between
                      px-6 py-4 border-b border-border-subtle
                      bg-bg-surface shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/users')}
            className="p-1.5 rounded-xl text-text-muted
                       hover:text-text-primary hover:bg-bg-elevated
                       transition-colors"
            title="Back to users"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <h1 className="text-lg font-bold text-text-primary">Edit User</h1>
            <p className="text-xs text-text-muted mt-0.5">
              Update member details and permissions
            </p>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-xl mx-auto">

          {/* User card */}
          <div className="flex items-center gap-4 p-4 rounded-2xl
                          bg-bg-surface border border-border-subtle mb-6">
            <Avatar username={userData.username} size="lg" />
            <div className="min-w-0">
              <p className="text-base font-semibold text-text-primary truncate">
                {userData.username}
              </p>
              <p className="text-sm text-text-muted truncate">{userData.email}</p>
              <div className="flex items-center gap-1.5 mt-1">
                {isOwn && (
                  <span className="px-1.5 py-0.5 rounded-full text-2xs font-semibold
                                   bg-success/10 text-success border border-success/20">
                    You
                  </span>
                )}
                {userData.role && (
                  <span className={`px-1.5 py-0.5 rounded-full text-2xs font-semibold border
                    ${userData.role === 'admin'
                      ? 'bg-primary/10 text-primary border-primary/20'
                      : 'bg-bg-elevated text-text-muted border-border-default'}`}>
                    {userData.role.charAt(0).toUpperCase() + userData.role.slice(1)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Success */}
            {successMsg && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl
                              bg-success/10 border border-success/20">
                <svg className="w-4 h-4 text-success shrink-0"
                     viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth={2}>
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                  <polyline points="22,4 12,14.01 9,11.01"/>
                </svg>
                <p className="text-sm text-success">{successMsg}</p>
              </div>
            )}

            {/* Mutation error */}
            {mutError && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl
                              bg-danger/10 border border-danger/20">
                <svg className="w-4 h-4 text-danger shrink-0"
                     viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p className="text-sm text-danger">
                  {error?.response?.data?.detail || 'Failed to update user'}
                </p>
              </div>
            )}

            {/* Username */}
            <FormField label="Username" htmlFor="username">
              <input
                id="username"
                type="text"
                value={form.username}
                onChange={(e) => setField('username', e.target.value)}
                placeholder="Enter username"
                className="field-input"
              />
            </FormField>

            {/* Email */}
            <FormField label="Email address" htmlFor="email">
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="user@example.com"
                className="field-input"
              />
            </FormField>

            {/* Role */}
            <FormField label="Role" htmlFor="role">
              <select
                id="role"
                value={form.role}
                onChange={(e) => setField('role', e.target.value)}
                className="field-input appearance-none cursor-pointer"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </FormField>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/users')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={isPending}
                disabled={!dirty || isPending}
                icon={
                  !isPending && (
                    <svg className="w-4 h-4" viewBox="0 0 24 24"
                         fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
                      <polyline points="17,21 17,13 7,13 7,21"/>
                      <polyline points="7,3 7,8 15,8"/>
                    </svg>
                  )
                }
              >
                {isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Shared input styles injected via a style tag for simplicity */}
      <style>{`
        .field-input {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 0.75rem;
          font-size: 0.875rem;
          background: var(--color-bg-elevated);
          border: 1px solid var(--color-border-default);
          color: var(--color-text-primary);
          transition: all 0.2s;
          outline: none;
        }
        .field-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 15%, transparent);
        }
        .field-input::placeholder {
          color: var(--color-text-muted);
        }
      `}</style>
    </div>
  )
}

// ── Small helpers ─────────────────────────────────────
function PageHeader({ onBack }) {
  return (
    <div className="flex items-center gap-3 px-6 py-4
                    border-b border-border-subtle bg-bg-surface shrink-0">
      <button
        onClick={onBack}
        className="p-1.5 rounded-xl text-text-muted
                   hover:text-text-primary hover:bg-bg-elevated
                   transition-colors"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <h1 className="text-lg font-bold text-text-primary">Edit User</h1>
    </div>
  )
}

function FormField({ label, htmlFor, children }) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-text-secondary mb-1.5"
      >
        {label}
      </label>
      {children}
    </div>
  )
}
