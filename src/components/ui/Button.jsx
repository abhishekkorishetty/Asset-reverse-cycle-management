import { cn } from '../../utils/cn.js'

const variants = {
  primary:   'bg-brand-600 hover:bg-brand-500 active:bg-brand-700 text-white shadow-sm hover:shadow-glow-blue/30',
  secondary: 'bg-surface-elevated hover:bg-surface-border text-slate-200 border border-surface-border hover:border-slate-500',
  danger:    'bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-600/40 hover:border-red-600',
  success:   'bg-emerald-600 hover:bg-emerald-500 text-white',
  ghost:     'text-slate-400 hover:text-slate-200 hover:bg-white/5',
  warning:   'bg-amber-600/20 hover:bg-amber-600 text-amber-400 hover:text-white border border-amber-500/30',
  outline:   'border border-brand-500/50 text-brand-400 hover:bg-brand-500/10',
}

const sizes = {
  xs:  'px-2.5 py-1.5 text-xs rounded-lg',
  sm:  'px-3.5 py-2 text-sm rounded-xl',
  md:  'px-4 py-2.5 text-sm rounded-xl',
  lg:  'px-5 py-3 text-base rounded-xl',
}

/**
 * Button component
 * @param {{ variant?: string, size?: string, loading?: boolean, leftIcon?: React.ReactNode, rightIcon?: React.ReactNode } & React.ButtonHTMLAttributes} props
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  ...props
}) {
  return (
    <button
      className={cn(
        'inline-flex items-center gap-2 font-semibold transition-all duration-200',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus:outline-none focus:ring-2 focus:ring-brand-500/50',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : leftIcon ? (
        <span className="shrink-0">{leftIcon}</span>
      ) : null}
      {children}
      {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  )
}
