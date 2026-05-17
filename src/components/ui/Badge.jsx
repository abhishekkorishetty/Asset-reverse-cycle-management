import { cn } from '../../utils/cn.js'
import { TICKET_STATUS_LABELS, TICKET_STATUS_COLORS } from '../../utils/constants.js'

const priorityMap = {
  CRITICAL: 'bg-red-500/20 text-red-300 border-red-500/30',
  HIGH:     'bg-orange-500/20 text-orange-300 border-orange-500/30',
  MEDIUM:   'bg-amber-500/20 text-amber-300 border-amber-500/30',
  LOW:      'bg-slate-500/20 text-slate-300 border-slate-500/30',
}

/**
 * Status badge for ticket workflow statuses
 */
export function StatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        'status-pill border',
        TICKET_STATUS_COLORS[status] || 'bg-slate-500/20 text-slate-400 border-slate-500/30',
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {TICKET_STATUS_LABELS[status] || status}
    </span>
  )
}

/**
 * Priority badge
 */
export function PriorityBadge({ priority, className }) {
  return (
    <span
      className={cn(
        'status-pill border',
        priorityMap[priority] || 'bg-slate-500/20 text-slate-400 border-slate-500/30',
        className
      )}
    >
      {priority}
    </span>
  )
}

/**
 * Generic badge
 */
export function Badge({ children, color = 'slate', className }) {
  const colorMap = {
    slate:   'bg-slate-500/20 text-slate-300 border-slate-500/30',
    blue:    'bg-blue-500/20 text-blue-300 border-blue-500/30',
    green:   'bg-green-500/20 text-green-300 border-green-500/30',
    red:     'bg-red-500/20 text-red-300 border-red-500/30',
    amber:   'bg-amber-500/20 text-amber-300 border-amber-500/30',
    purple:  'bg-violet-500/20 text-violet-300 border-violet-500/30',
    cyan:    'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    orange:  'bg-orange-500/20 text-orange-300 border-orange-500/30',
  }
  return (
    <span className={cn('status-pill border', colorMap[color], className)}>
      {children}
    </span>
  )
}
