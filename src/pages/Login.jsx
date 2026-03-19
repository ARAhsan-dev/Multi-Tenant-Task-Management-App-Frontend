import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { validateLogin } from '@/utils/validators'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth()
  const navigate                            = useNavigate()
  const [form,   setForm]   = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiErr, setApiErr] = useState('')

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true })
  }, [isAuthenticated, navigate])

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
    setErrors((p) => ({ ...p, [e.target.name]: '' }))
    setApiErr('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { valid, errors: errs } = validateLogin(form)
    if (!valid) { setErrors(errs); return }
    const result = await login(form.username, form.password)
    if (result.success) navigate('/dashboard', { replace: true })
    else setApiErr(result.error)
  }

  // Keyboard — Enter submits
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit(e)
  }

  return (
    <div className="min-h-screen flex items-center justify-center
                    bg-bg-base p-4 relative overflow-hidden">

      {/* ── Background glows ── */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96
                        bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96
                        bg-primary/3 rounded-full blur-3xl" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage:
              'linear-gradient(#6366F1 1px, transparent 1px),' +
              'linear-gradient(90deg, #6366F1 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10 animate-slide-up">

        {/* ── Logo ── */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-2xl bg-primary/15
                          flex items-center justify-center
                          shadow-glow border border-primary/20">
            <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5
                       a2 2 0 012-2h11" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gradient-primary">
              TaskFlow
            </h1>
            <p className="text-xs text-text-muted">
              Multi-tenant task management
            </p>
          </div>
        </div>

        {/* ── Card ── */}
        <div className="glass-elevated rounded-2xl border
                        border-border-default shadow-modal p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-text-primary mb-1">
              Welcome back
            </h2>
            <p className="text-sm text-text-muted">
              Sign in to your workspace
            </p>
          </div>

          {/* API error */}
          {apiErr && (
            <div className="mb-5 px-4 py-3 rounded-xl
                            bg-danger/10 border border-danger/20
                            text-sm text-danger animate-slide-down">
              {apiErr}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4"
                onKeyDown={handleKeyDown}>
            <Input
              label="Username"
              name="username"
              type="text"
              placeholder="Enter your username"
              value={form.username}
              onChange={handleChange}
              error={errors.username}
              disabled={loading}
              autoComplete="username"
              autoFocus
              icon={
                <svg className="w-4 h-4" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0
                           00-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              }
            />

            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              disabled={loading}
              autoComplete="current-password"
              icon={
                <svg className="w-4 h-4" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth={2}>
                  <rect x="3" y="11" width="18" height="11"
                        rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
              }
            />

            <Button
              type="submit"
              className="w-full mt-2"
              size="lg"
              loading={loading}
              disabled={loading}
            >
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-text-muted">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-primary hover:text-primary/80
                         font-medium transition-colors"
            >
              Create one
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-text-muted mt-6">
          Secured with JWT authentication
        </p>
      </div>
    </div>
  )
}