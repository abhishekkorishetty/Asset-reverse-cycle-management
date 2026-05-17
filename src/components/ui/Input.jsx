import { forwardRef } from 'react'
import { cn } from '../../utils/cn.js'

/**
 * Input component
 */
export const Input = forwardRef(function Input(
  { label, error, hint, leftIcon, rightIcon, className, required, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            'form-input',
            leftIcon && 'pl-9',
            rightIcon && 'pr-9',
            error && 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4">
            {rightIcon}
          </span>
        )}
      </div>
      {error && <p className="form-error">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 mt-1.5">{hint}</p>}
    </div>
  )
})

/**
 * Textarea component
 */
export const Textarea = forwardRef(function Textarea(
  { label, error, hint, className, required, rows = 3, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          'form-input resize-none',
          error && 'border-red-500/70 focus:ring-red-500/30 focus:border-red-500',
          className
        )}
        {...props}
      />
      {error && <p className="form-error">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 mt-1.5">{hint}</p>}
    </div>
  )
})

/**
 * Select component
 */
export const Select = forwardRef(function Select(
  { label, error, hint, className, required, children, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
      )}
      <select
        ref={ref}
        className={cn(
          'form-input appearance-none cursor-pointer',
          error && 'border-red-500/70 focus:ring-red-500/30',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="form-error">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 mt-1.5">{hint}</p>}
    </div>
  )
})
