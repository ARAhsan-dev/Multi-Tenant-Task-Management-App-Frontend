const sizes = {
  sm: 'w-3.5 h-3.5 border-[1.5px]',
  md: 'w-4 h-4 border-2',
  lg: 'w-6 h-6 border-2',
  xl: 'w-8 h-8 border-[3px]',
}

export default function Spinner({ size = 'md', className = '' }) {
  return (
    <span
      className={`
        inline-block rounded-full
        border-current border-r-transparent
        animate-spin shrink-0
        ${sizes[size] || sizes.md}
        ${className}
      `}
      role="status"
      aria-label="Loading"
    />
  )
}