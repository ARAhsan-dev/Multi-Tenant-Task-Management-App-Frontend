export default function Badge({
  children,
  variant   = 'default',
  size      = 'md',
  dot       = false,
  className = '',
}) {
  const variants = {
    default:    'bg-bg-overlay text-text-secondary border-border-default',
    primary:    'bg-primary/10 text-primary border-primary/20',
    success:    'bg-success/10 text-success border-success/20',
    warning:    'bg-warning/10 text-warning border-warning/20',
    danger:     'bg-danger/10  text-danger  border-danger/20',
    todo:       'bg-slate-400/10  text-slate-400  border-slate-400/20',
    in_progress:'bg-indigo-400/10 text-indigo-400 border-indigo-400/20',
    done:       'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
    low:        'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
    medium:     'bg-amber-400/10  text-amber-400   border-amber-400/20',
    high:       'bg-red-400/10    text-red-400     border-red-400/20',
  }

  const sizes = {
    sm: 'px-1.5 py-0.5 text-2xs',
    md: 'px-2 py-0.5 text-xs',
    lg: 'px-2.5 py-1 text-sm',
  }

  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-full
        font-medium border
        ${variants[variant] || variants.default}
        ${sizes[size]       || sizes.md}
        ${className}
      `}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current shrink-0"
        />
      )}
      {children}
    </span>
  )
}