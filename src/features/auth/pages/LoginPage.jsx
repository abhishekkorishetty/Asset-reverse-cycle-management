import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Zap, Eye, EyeOff, LogIn } from 'lucide-react'
import { useAuthStore } from '../../../store/authStore.js'
import { MOCK_USERS } from '../../../mocks/data/index.js'
import { ROLE_LABELS } from '../../../utils/constants.js'
import { Button } from '../../../components/ui/Button.jsx'
import { Input } from '../../../components/ui/Input.jsx'
import { cn } from '../../../utils/cn.js'
import toast from 'react-hot-toast'

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const isLoading = useAuthStore((s) => s.isLoading)
  const [showPass, setShowPass] = useState(false)
  const [selectedDemo, setSelectedDemo] = useState(null)

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password)
    if (result.success) {
      toast.success('Welcome to ARMS!')
      navigate('/')
    } else {
      toast.error('Invalid credentials')
    }
  }

  const quickLogin = (user) => {
    setSelectedDemo(user.id)
    setValue('email', user.email)
    setValue('password', 'demo123')
  }

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Left — Branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-surface via-surface-card to-brand-950 relative overflow-hidden">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />

        {/* Glow orbs */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center shadow-glow-blue">
            <Zap size={20} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-lg tracking-tight">ARMS</p>
            <p className="text-slate-500 text-xs">Asset Repair & Replacement Management</p>
          </div>
        </div>

        {/* Main copy */}
        <div className="relative space-y-6">
          <div className="space-y-3">
            <h2 className="text-4xl font-bold text-white leading-tight">
              Zero downtime.<br />
              <span className="text-gradient">Full traceability.</span>
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed max-w-md">
              Enterprise-grade asset defect tracking with workflow automation, immutable audit trails, and real-time replacement triggers.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2">
            {['8 Role Types', 'Immutable Audit', 'SLA Alerts', 'Visual Diff', 'Zero Downtime'].map((f) => (
              <span key={f} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 font-medium">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Workflow steps preview */}
        <div className="relative">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Workflow Stages</p>
          <div className="flex items-center gap-1.5 flex-wrap">
            {['DC/XD Ops', '→', 'IT Validation', '→', 'Repair/Vendor', '→', 'Superstore', '→', 'Closure'].map((s, i) => (
              <span key={i} className={cn(
                'text-xs font-medium',
                s === '→' ? 'text-slate-600' : 'px-2.5 py-1 rounded-lg bg-surface-elevated border border-surface-border text-slate-400'
              )}>
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8 animate-slide-up">
          {/* Header */}
          <div>
            <div className="lg:hidden flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-bold text-white">ARMS</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Sign in to ARMS</h1>
            <p className="text-slate-400 mt-1 text-sm">Access the asset repair management system</p>
          </div>

          {/* Demo quick-login */}
          <div className="bg-surface-elevated border border-surface-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Demo — Quick Role Access</p>
            <div className="grid grid-cols-2 gap-2">
              {MOCK_USERS.map((u) => (
                <button
                  key={u.id}
                  onClick={() => quickLogin(u)}
                  className={cn(
                    'flex items-center gap-2 p-2 rounded-xl text-left transition-all border',
                    selectedDemo === u.id
                      ? 'bg-brand-600/20 border-brand-500/40 text-brand-300'
                      : 'bg-surface-card border-surface-border hover:border-slate-500 text-slate-400 hover:text-slate-200'
                  )}
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center text-white text-[9px] font-bold shrink-0">
                    {u.avatar}
                  </div>
                  <span className="text-[10px] font-medium leading-tight">{ROLE_LABELS[u.role]}</span>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-600 mt-2">Password for all demo users: <code className="text-slate-400">demo123</code></p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="user@arms.local"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.password?.message}
              rightIcon={
                <button type="button" onClick={() => setShowPass(!showPass)} className="text-slate-400 hover:text-slate-200">
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              }
              {...register('password')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isLoading}
              className="w-full justify-center mt-2"
              leftIcon={<LogIn size={16} />}
            >
              Sign In
            </Button>
          </form>

          <p className="text-center text-xs text-slate-600">
            ARMS v1.0 · Asset Repair & Replacement Management System
          </p>
        </div>
      </div>
    </div>
  )
}
