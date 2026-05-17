import { cn } from '../../utils/cn.js'

/**
 * Card component
 */
export function Card({ className, children, hover = false, glass = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-surface-border',
        glass ? 'bg-glass-gradient backdrop-blur-sm' : 'bg-surface-card',
        hover && 'hover:border-slate-500/60 hover:shadow-card transition-all duration-300 cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={cn('px-5 py-4 border-b border-surface-border', className)} {...props}>
      {children}
    </div>
  )
}

export function CardBody({ className, children, ...props }) {
  return (
    <div className={cn('p-5', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div className={cn('px-5 py-4 border-t border-surface-border', className)} {...props}>
      {children}
    </div>
  )
}
