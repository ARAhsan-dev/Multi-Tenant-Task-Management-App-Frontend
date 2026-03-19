import { getInitials, getAvatarColor, truncateUsername } from '@/utils/strings'

export default function Avatar({
  username,
  size      = 'md',
  className = '',
  showTooltip = false,
}) {
  const sizes = {
    xs:  'w-5 h-5 text-2xs',
    sm:  'w-6 h-6 text-xs',
    md:  'w-8 h-8 text-xs',
    lg:  'w-10 h-10 text-sm',
    xl:  'w-12 h-12 text-base',
  }

  const initials = getInitials(username)
  const color    = getAvatarColor(username)

  return (
    <div
      title={showTooltip ? truncateUsername(username) : undefined}
      className={`
        relative inline-flex items-center justify-center
        rounded-full font-semibold shrink-0 select-none
        ring-2 ring-bg-base
        ${sizes[size] || sizes.md}
        ${className}
      `}
      style={{ backgroundColor: color + '30', color }}
    >
      {initials}
    </div>
  )
}

// Avatar group — stacked avatars
export function AvatarGroup({ usernames = [], max = 3, size = 'sm' }) {
  const visible  = usernames.slice(0, max)
  const overflow = usernames.length - max

  return (
    <div className="flex items-center">
      {visible.map((username, i) => (
        <div
          key={username}
          style={{ marginLeft: i === 0 ? 0 : '-6px', zIndex: visible.length - i }}
          className="relative"
        >
          <Avatar username={username} size={size} showTooltip />
        </div>
      ))}
      {overflow > 0 && (
        <div
          style={{ marginLeft: '-6px' }}
          className={`
            relative inline-flex items-center justify-center
            rounded-full font-semibold text-2xs
            bg-bg-overlay text-text-muted
            ring-2 ring-bg-base
            w-6 h-6
          `}
        >
          +{overflow}
        </div>
      )}
    </div>
  )
}