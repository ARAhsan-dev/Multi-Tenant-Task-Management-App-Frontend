/**
 * Highlight matching search terms in text
 * Returns array of {text, highlight} parts
 */
export function highlightMatch(text, query) {
  if (!query || !text) return [{ text: text || '', highlight: false }]

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex   = new RegExp(`(${escaped})`, 'gi')
  const parts   = text.split(regex)

  return parts.map((part) => ({
    text:      part,
    highlight: regex.test(part),
  }))
}

export function truncateUsername(username, max = 15) {
  if (!username) return ''
  if (username.length <= max) return username
  return username.slice(0, max) + '…'
}

/**
 * Get initials from a username
 * e.g. "john_doe" → "JD", "alice" → "AL"
 */
export function getInitials(username) {
  if (!username) return '??'
  const parts = username.split(/[_\s-]/).filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return username.slice(0, 2).toUpperCase()
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text, maxLength = 100) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

/**
 * Convert snake_case to Title Case
 * e.g. "in_progress" → "In Progress"
 */
export function snakeToTitle(str) {
  if (!str) return ''
  return str
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Generate a consistent avatar color from a string
 */
const AVATAR_COLORS = [
  '#6366F1', '#8B5CF6', '#EC4899',
  '#10B981', '#F59E0B', '#3B82F6',
  '#EF4444', '#14B8A6', '#F97316',
]

export function getAvatarColor(str) {
  if (!str) return AVATAR_COLORS[0]
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

/**
 * Pluralize a word
 * e.g. pluralize('task', 3) → "3 tasks"
 */
export function pluralize(word, count) {
  return `${count} ${count === 1 ? word : word + 's'}`
}