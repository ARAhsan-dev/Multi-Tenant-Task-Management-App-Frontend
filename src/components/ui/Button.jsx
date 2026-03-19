import { forwardRef } from 'react'
import Spinner from './Spinner'

const variants = {
  primary: `
    bg-primary hover:bg-primary-hover text-white
    shadow-glow-sm hover:shadow-glow
    border border-primary/20
  `,
  secondary: `
    bg-bg-elevated hover:bg-bg-overlay text-text-primary
    border border-border-default hover:border-border-strong
  `,
  ghost: `
    bg-transparent hover:bg-bg-elevated
    text-text-secondary hover:text-text-primary
    border border-transparent hover:border-border-subtle
  `,
  danger: `
    bg-danger/10 hover:bg-danger/20 text-danger
    border border-danger/20 hover:border-danger/40
  `,
  success: `
    bg-success/10 hover:bg-success/20 text-success
    border border-success/20 hover:border-success/40
  `,
  outline: `
    bg-transparent hover:bg-bg-elevated text-text-primary
    border border-border-default hover:border-primary/50
  `,
}

const sizes = {
  xs: 'px-2.5 py-1 text-xs rounded-lg gap-1',
  sm: 'px-3 py-1.5 text-sm rounded-xl gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-base rounded-xl gap-2',
  xl: 'px-6 py-3 text-base rounded-2xl gap-2.5',
}

const Button = forwardRef(({
  children,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  icon,
  iconRight,
  className = '',
  ...props
}, ref) => {
  const isDisabled = disabled || loading

  return (
    <button
      ref={ref}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center font-medium
        transition-all duration-200 cursor-pointer
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-primary/50 focus-visible:ring-offset-2
        focus-visible:ring-offset-bg-base
        disabled:opacity-50 disabled:cursor-not-allowed
        disabled:pointer-events-none select-none
        ${variants[variant] || variants.primary}
        ${sizes[size]       || sizes.md}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <Spinner size={size === 'xs' || size === 'sm' ? 'sm' : 'md'} />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      {children}
      {!loading && iconRight && (
        <span className="shrink-0">{iconRight}</span>
      )}
    </button>
  )
})

Button.displayName = 'Button'
export default Button