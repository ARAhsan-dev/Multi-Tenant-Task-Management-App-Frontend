import { format, formatDistanceToNow, isBefore,
         isToday, addDays, parseISO, differenceInDays } from 'date-fns'
import { DUE_DATE_STATUS } from '@/constants'

/** --------------------------
 * Display Formatting
 * -------------------------- */

/**
 * Format a date string for display
 * e.g. "Dec 31, 2025"
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy')
  } catch {
    return '—'
  }
}

/**
 * Format date as short
 * e.g. "Dec 31"
 */
export function formatDateShort(dateStr) {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'MMM d')
  } catch {
    return '—'
  }
}

/**
 * Format as relative time
 * e.g. "3 days ago", "in 2 days"
 */
export function formatRelative(dateStr) {
  if (!dateStr) return '—'
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true })
  } catch {
    return '—'
  }
}

/** --------------------------
 * Due Date Status
 * -------------------------- */

/**
 * Get due date status for color coding
 */
export function getDueDateStatus(dateStr) {
  if (!dateStr) return null
  try {
    const date = parseISO(dateStr)
    const now  = new Date()

    if (isBefore(date, now) && !isToday(date)) return DUE_DATE_STATUS.OVERDUE
    if (isToday(date))                          return DUE_DATE_STATUS.DUE_TODAY
    if (isBefore(date, addDays(now, 3)))        return DUE_DATE_STATUS.DUE_SOON
    return DUE_DATE_STATUS.UPCOMING
  } catch {
    return null
  }
}

/**
 * Get color class for due date
 */
export function getDueDateColor(dateStr) {
  const dueDateStatus = getDueDateStatus(dateStr)
  switch (dueDateStatus) {
    case DUE_DATE_STATUS.OVERDUE:   return 'text-red-400'
    case DUE_DATE_STATUS.DUE_TODAY: return 'text-amber-400'
    case DUE_DATE_STATUS.DUE_SOON:  return 'text-amber-400'
    default:                        return 'text-slate-400'
  }
}

/**
 * Days remaining until due date (negative = overdue)
 */
export function daysUntilDue(dateStr) {
  if (!dateStr) return null
  try {
    return differenceInDays(parseISO(dateStr), new Date())
  } catch {
    return null
  }
}

/** --------------------------
 * Input Conversion (Date Only)
 * -------------------------- */

/**
 * Format ISO string for input[type=date]
 * e.g. "2025-12-31"
 */
export function toInputDate(dateStr) {
  if (!dateStr) return ''
  try {
    const date = parseISO(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  } catch {
    return ''
  }
}

/**
 * Convert input[type=date] value back to ISO string
 */
export function fromInputDate(value) {
  if (!value) return null
  try {
    return new Date(value).toISOString()
  } catch {
    return null
  }
}