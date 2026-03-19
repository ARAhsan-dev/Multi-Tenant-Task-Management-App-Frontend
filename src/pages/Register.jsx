import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { validateRegister } from '@/utils/validators'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function Register() {
  const { register, createTenant, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()

  const [step,   setStep]   = useState(1) // 1 = org, 2 = account
  const [mode,   setMode]   = useState('new') // 'new' | 'join'
  const [form,   setForm]   = useState({
    organizationName: '',
    tenantId:         '',
    username:         '',
    email:            '',
    password:         '',
    confirmPassword:  '',
  })
  const [errors,     setErrors]     = useState({})
  const [apiErr,     setApiErr]     = useState('')
  const [stepLoading, setStepLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true })
  }, [isAuthenticated, navigate])

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
    setErrors((p) => ({ ...p, [e.target.name]: '' }))
    setApiErr('')
  }

  // ── Step 1 — Organisation ────────────────────────────
  const handleStep1 = async () => {
    if (mode === 'new') {
      if (!form.organizationName.trim()) {
        setErrors({ organizationName: 'Organization name is required' })
        return
      }
      setStepLoading(true)
      const result = await createTenant(form.organizationName.trim())
      setStepLoading(false)
      if (!result.success) { setApiErr(result.error); return }
      setForm((p) => ({ ...p, tenantId: String(result.tenant.id) }))
    } else {
      if (!form.tenantId.trim() || isNaN(parseInt(form.tenantId))) {
        setErrors({ tenantId: 'Enter a valid Organization ID' })
        return
      }
    }
    setStep(2)
  }

  // ── Step 2 — Account ─────────────────────────────────
  const handleStep2 = async () => {
    const { valid, errors: errs } = validateRegister({
      username:        form.username,
      email:           form.email,
      password:        form.password,
      confirmPassword: form.confirmPassword,
    })
    if (!valid) { setErrors(errs); return }

    const result = await register({
      tenant_id: parseInt(form.tenantId),
      username:  form.username,
      email:     form.email,
      password:  form.password,
    })

    if (result.success) navigate('/dashboard', { replace: true })
    else setApiErr(result.error)
  }

  const isProcessing = loading || stepLoading

  return (
    <div className="min-h-screen flex items-center justify-center
                    bg-bg-base p-4 relative overflow-hidden">

      {/* ── Background ── */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96
                        bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80
                        bg-primary/3 rounded-full blur-3xl" />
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

          {/* Progress steps */}
          <div className="flex items-center gap-2 mb-7">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`
                  w-7 h-7 rounded-full flex items-center justify-center
                  text-xs font-bold transition-all duration-300
                  ${step >= s
                    ? 'bg-primary text-white shadow-glow-sm'
                    : 'bg-bg-overlay text-text-muted border border-border-default'
                  }
                `}>
                  {step > s ? (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24"
                         fill="none" stroke="currentColor" strokeWidth={3}>
                      <path d="M20 6L9 17l-5-5" strokeLinecap="round"
                            strokeLinejoin="round"/>
                    </svg>
                  ) : s}
                </div>
                <span className={`text-xs font-medium transition-colors
                  ${step >= s ? 'text-text-primary' : 'text-text-muted'}`}>
                  {s === 1 ? 'Organization' : 'Account'}
                </span>
                {s < 2 && (
                  <div className={`flex-1 h-px transition-colors
                    ${step > s
                      ? 'bg-primary/50'
                      : 'bg-border-default'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* API error */}
          {apiErr && (
            <div className="mb-5 px-4 py-3 rounded-xl
                            bg-danger/10 border border-danger/20
                            text-sm text-danger animate-slide-down">
              {apiErr}
            </div>
          )}

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-text-primary mb-1">
                  Set up your workspace
                </h2>
                <p className="text-sm text-text-muted">
                  Create a new organization or join an existing one
                </p>
              </div>

              {/* Mode toggle */}
              <div className="flex gap-2 p-1 bg-bg-elevated
                              rounded-xl border border-border-default">
                {[
                  { value: 'new',  label: 'New Organization' },
                  { value: 'join', label: 'Join Existing'    },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setMode(opt.value)
                      setErrors({})
                    }}
                    className={`
                      flex-1 py-2 rounded-lg text-sm font-medium
                      transition-all duration-200
                      ${mode === opt.value
                        ? 'bg-primary/15 text-primary border border-primary/25'
                        : 'text-text-muted hover:text-text-primary'
                      }
                    `}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {mode === 'new' ? (
                <Input
                  label="Organization Name"
                  name="organizationName"
                  placeholder="e.g. Acme Corporation"
                  value={form.organizationName}
                  onChange={handleChange}
                  error={errors.organizationName}
                  disabled={isProcessing}
                  autoFocus
                  icon={
                    <svg className="w-4 h-4" viewBox="0 0 24 24"
                         fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5
                               a2 2 0 01-2-2z"/>
                      <polyline points="9,22 9,12 15,12 15,22"/>
                    </svg>
                  }
                />
              ) : (
                <Input
                  label="Organization ID"
                  name="tenantId"
                  type="number"
                  placeholder="Enter your organization ID"
                  value={form.tenantId}
                  onChange={handleChange}
                  error={errors.tenantId}
                  disabled={isProcessing}
                  autoFocus
                  hint="Ask your organization admin for the ID"
                  icon={
                    <svg className="w-4 h-4" viewBox="0 0 24 24"
                         fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x="2" y="7" width="20" height="14"
                            rx="2" ry="2"/>
                      <path d="M16 21V5a2 2 0 00-2-2h-4
                               a2 2 0 00-2 2v16"/>
                    </svg>
                  }
                />
              )}

              <Button
                className="w-full"
                size="lg"
                loading={isProcessing}
                disabled={isProcessing}
                onClick={handleStep1}
                iconRight={
                  <svg className="w-4 h-4" viewBox="0 0 24 24"
                       fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M5 12h14M12 5l7 7-7 7"
                          strokeLinecap="round"/>
                  </svg>
                }
              >
                Continue
              </Button>
            </div>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-text-primary mb-1">
                  Create your account
                </h2>
                <p className="text-sm text-text-muted">
                  {mode === 'new'
                    ? `Setting up workspace: ${form.organizationName}`
                    : `Joining organization #${form.tenantId}`
                  }
                </p>
              </div>

              <Input
                label="Username"
                name="username"
                placeholder="johndoe"
                value={form.username}
                onChange={handleChange}
                error={errors.username}
                disabled={isProcessing}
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
                label="Email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                disabled={isProcessing}
                icon={
                  <svg className="w-4 h-4" viewBox="0 0 24 24"
                       fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0
                             1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2
                             V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                }
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Min 8 chars"
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                  disabled={isProcessing}
                  icon={
                    <svg className="w-4 h-4" viewBox="0 0 24 24"
                         fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x="3" y="11" width="18" height="11"
                            rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0110 0v4"/>
                    </svg>
                  }
                />
                <Input
                  label="Confirm"
                  name="confirmPassword"
                  type="password"
                  placeholder="Repeat"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                  disabled={isProcessing}
                  icon={
                    <svg className="w-4 h-4" viewBox="0 0 24 24"
                         fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x="3" y="11" width="18" height="11"
                            rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0110 0v4"/>
                    </svg>
                  }
                />
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  variant="secondary"
                  className="flex-1"
                  size="lg"
                  onClick={() => setStep(1)}
                  disabled={isProcessing}
                >
                  Back
                </Button>
                <Button
                  className="flex-1"
                  size="lg"
                  loading={isProcessing}
                  disabled={isProcessing}
                  onClick={handleStep2}
                >
                  Create Account
                </Button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-text-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-primary hover:text-primary/80
                         font-medium transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}