import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { usersAPI } from '@/api'
import { useToast } from '@/hooks/useToast'

export default function CreateUserModal({
  isOpen,
  onClose,
  tenantId,
}) {
  const toast = useToast()
  const queryClient = useQueryClient()

  const tenantIdNum = useMemo(() => {
    if (tenantId === undefined || tenantId === null) return null
    const n = Number(tenantId)
    return Number.isFinite(n) ? n : null
  }, [tenantId])

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => {
      setForm({
        username: '',
        email: '',
        password: '',
      })
      setErrors({})
    }, 0)
    return () => clearTimeout(timer)
  }, [isOpen])

  const setField = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }))
    setErrors((p) => (p[field] ? { ...p, [field]: '' } : p))
  }

  const validate = () => {
    const next = {}
    if (!form.username.trim()) next.username = 'Username is required'
    if (!form.email.trim()) next.email = 'Email is required'
    // Basic sanity check; backend will enforce stricter rules.
    if (form.email.trim() && !form.email.includes('@')) next.email = 'Enter a valid email'
    if (!form.password.trim()) next.password = 'Password is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const {
    mutate: createUser,
    isPending,
  } = useMutation({
    mutationFn: (payload) => usersAPI.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-users'] })
      queryClient.invalidateQueries({
        queryKey: ['tenant-users', tenantIdNum ?? undefined],
      })
      toast.success('Member added successfully')
      onClose()
    },
    onError: (err) => {
      toast.error(err?.response?.data?.detail || 'Failed to add member')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!tenantIdNum) {
      toast.error('No tenant found for the current user')
      return
    }
    if (!validate()) return

    const payload = {
      tenant_id: tenantIdNum,
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password.trim(),
    }

    createUser(payload)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Member"
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-text-muted">
          This will create a new user under your current workspace.
        </p>

        <Input
          label="Username"
          name="username"
          placeholder="e.g. johndoe"
          value={form.username}
          onChange={(e) => setField('username', e.target.value)}
          error={errors.username}
          disabled={isPending}
          autoFocus
        />

        <Input
          label="Email"
          name="email"
          placeholder="user@example.com"
          type="email"
          value={form.email}
          onChange={(e) => setField('email', e.target.value)}
          error={errors.email}
          disabled={isPending}
        />

        <Input
          label="Password"
          name="password"
          placeholder="Enter a password"
          type="password"
          value={form.password}
          onChange={(e) => setField('password', e.target.value)}
          disabled={isPending}
          error={errors.password}
          hint="Password is required to create the user."
        />

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            loading={isPending}
            disabled={isPending}
          >
            {isPending ? 'Adding…' : 'Add Member'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

