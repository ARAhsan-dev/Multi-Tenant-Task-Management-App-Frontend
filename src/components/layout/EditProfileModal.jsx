import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { usersAPI } from '@/api'
import { useAuth } from '@/hooks/useAuth'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'

function buildForm(user) {
  return {
    username: user?.username || '',
    email: user?.email || '',
    password: '',
  }
}

export default function EditProfileModal({ isOpen, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [form, setForm] = useState(() => buildForm(user))
  const [dirty, setDirty] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setForm(buildForm(user))
      setDirty(false)
      setSuccessMsg('')
      setShowDeleteConfirm(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const set = (field, value) => {
    if (field === 'username' && value.length > 10) return
    setForm((p) => ({ ...p, [field]: value }))
    setDirty(true)
    setSuccessMsg('')
  }

  // ── Update mutation ───────────────────────────────────
  const {
    mutate: updateUser,
    isPending: saving,
    isError: saveError,
    error: saveErr,
  } = useMutation({
    mutationFn: (payload) => usersAPI.update(user.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-users'] })
      queryClient.invalidateQueries({ queryKey: ['user', String(user.id)] })
      setDirty(false)
      setSuccessMsg('Profile updated successfully!')
      setForm((p) => ({ ...p, password: '' }))
    },
  })

  // ── Delete mutation ───────────────────────────────────
  const {
    mutate: deleteUser,
    isPending: deleting,
    isError: delError,
  } = useMutation({
    mutationFn: () => usersAPI.delete(user.id),
    onSuccess: () => {
      logout()
      navigate('/login')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {}
    if (form.username !== user.username) payload.username = form.username
    if (form.email !== user.email) payload.email = form.email
    if (form.password) payload.password = form.password
    if (!Object.keys(payload).length) return
    updateUser(payload)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" title="Edit Profile">
      <div className="space-y-5">

        {/* ── Avatar + name ── */}
        <div className="flex items-center gap-3 pb-1">
          <Avatar username={user?.username} size="lg" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">
              {user?.username}
            </p>
            <p className="text-xs text-text-muted truncate">
              {user?.email}
            </p>
          </div>
        </div>

        {/* ── Success ── */}
        {successMsg && (
          <div className="flex items-center gap-2 px-3 py-2.5
                          rounded-xl bg-success/10 border border-success/20">
            <svg className="w-4 h-4 text-success shrink-0"
              viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22,4 12,14.01 9,11.01" />
            </svg>
            <p className="text-sm text-success">{successMsg}</p>
          </div>
        )}

        {/* ── Save error ── */}
        {saveError && (
          <div className="px-3 py-2.5 rounded-xl
                          bg-danger/10 border border-danger/20">
            <p className="text-sm text-danger">
              {saveErr?.response?.data?.detail || 'Failed to update profile'}
            </p>
          </div>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Username */}
          <Field
            label={`Username (${form.username.length}/10)`}
            htmlFor="ep-username"
          >
            <input
              id="ep-username"
              type="text"
              value={form.username}
              onChange={(e) => set('username', e.target.value)}
              placeholder="Username"
              className="ep-input"
            />
          </Field>

          {/* Email */}
          <Field label="Email" htmlFor="ep-email">
            <div className="ep-input flex items-center gap-2 py-2.5 px-3 text-sm text-text-primary bg-bg-surface/50">
              <svg className="w-4 h-4 text-text-muted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              {form.email || 'No email set'}
              <div className="ml-auto text-xs text-text-muted bg-bg-elevated/50 px-2 py-0.5 rounded-full">
                Your Email
              </div>
            </div>
          </Field>
          {/* Password */}
          <Field label="New Password" htmlFor="ep-password">
            <input
              id="ep-password"
              type="password"
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              placeholder="Leave blank to keep current"
              className="ep-input"
            />
          </Field>

          {/* ── Save / Cancel ── */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={saving}
              disabled={!dirty || saving}
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </form>

        {/* ── Danger zone ── */}
        <div className="border-t border-border-subtle pt-4">
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center gap-2 px-3 py-2
                         rounded-xl text-sm text-danger
                         hover:bg-danger/10 border border-transparent
                         hover:border-danger/20 transition-all duration-200"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth={2}>
                <polyline points="3,6 5,6 21,6" />
                <path d="M19 6l-1 14a2 2 0 01-2 2H8
                         a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
              </svg>
              Delete my account
            </button>
          ) : (
            <div className="rounded-xl border border-danger/30
                            bg-danger/5 p-3 space-y-3">
              <p className="text-sm text-text-primary font-medium">
                Delete your account?
              </p>
              <p className="text-xs text-text-muted">
                This is permanent and cannot be undone.
                You will be logged out immediately.
              </p>
              {delError && (
                <p className="text-xs text-danger">
                  Failed to delete account.
                </p>
              )}
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="xs"
                  loading={deleting}
                  onClick={() => deleteUser()}
                >
                  {deleting ? 'Deleting…' : 'Yes, delete'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Input styles ── */}
      <style>{`
        .ep-input {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 0.75rem;
          font-size: 0.875rem;
          background: var(--color-bg-elevated, #1e2030);
          border: 1px solid var(--color-border-default, #2d3148);
          color: var(--color-text-primary, #e2e8f0);
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .ep-input:focus {
          border-color: var(--color-primary, #6366f1);
          box-shadow: 0 0 0 3px color-mix(in srgb,
            var(--color-primary, #6366f1) 15%, transparent);
        }
        .ep-input::placeholder {
          color: var(--color-text-muted, #64748b);
        }
      `}</style>
    </Modal>
  )
}

function Field({ label, htmlFor, children }) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-text-muted mb-1"
      >
        {label}
      </label>
      {children}
    </div>
  )
}