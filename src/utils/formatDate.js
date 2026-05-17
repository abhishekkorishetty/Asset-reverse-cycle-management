import { format, formatDistanceToNow, isAfter, subHours, parseISO } from 'date-fns'

/**
 * Format a date string to a human-readable format
 * @param {string|Date} date
 * @param {string} fmt
 * @returns {string}
 */
export function formatDate(date, fmt = 'dd MMM yyyy, HH:mm') {
  if (!date) return '—'
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, fmt)
}

/**
 * Get relative time from now (e.g. "2 hours ago")
 * @param {string|Date} date
 * @returns {string}
 */
export function timeAgo(date) {
  if (!date) return '—'
  const d = typeof date === 'string' ? parseISO(date) : date
  return formatDistanceToNow(d, { addSuffix: true })
}

/**
 * Check if a ticket is breaching SLA (older than 24 hours without action)
 * @param {string|Date} createdAt
 * @param {string} status
 * @returns {boolean}
 */
export function isSLABreach(createdAt, status) {
  if (!createdAt) return false
  const slaDeadline = status === 'AWAITING_VALIDATION'
  if (!slaDeadline) return false
  const d = typeof createdAt === 'string' ? parseISO(createdAt) : createdAt
  return !isAfter(d, subHours(new Date(), 24))
}

/**
 * Get hours elapsed since a date
 * @param {string|Date} date
 * @returns {number}
 */
export function hoursElapsed(date) {
  if (!date) return 0
  const d = typeof date === 'string' ? parseISO(date) : date
  return Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60))
}
