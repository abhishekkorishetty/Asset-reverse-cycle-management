import { Bell, Search, Users } from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../../store/authStore.js'
import { MOCK_USERS } from '../../mocks/data/index.js'
import { ROLE_LABELS } from '../../utils/constants.js'
import { cn } from '../../utils/cn.js'

export function TopBar({ title, subtitle }) {
  const user = useAuthStore((s) => s.user)
  const switchUser = useAuthStore((s) => s.switchUser)
  const [showSwitcher, setShowSwitcher] = useState(false)

  return (
    <header className="fixed top-0 right-0 left-64 h-16 bg-surface-card/80 backdrop-blur-sm border-b border-surface-border flex items-center justify-between px-6 z-30">
      {/* Page title */}
      <div>
        <h1 className="text-base font-bold text-slate-100 leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Demo user switcher */}
        <div className="relative">
          <button
            onClick={() => setShowSwitcher(!showSwitcher)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-elevated border border-surface-border hover:border-brand-500/40 text-xs font-medium text-slate-300 transition-all"
          >
            <Users size={13} />
            <span>Switch Role</span>
          </button>

          {showSwitcher && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowSwitcher(false)} />
              <div className="absolute right-0 top-full mt-2 w-72 bg-surface-card border border-surface-border rounded-2xl shadow-2xl z-50 overflow-hidden animate-slide-up">
                <div className="px-4 py-3 border-b border-surface-border">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Demo: Switch User Role</p>
                </div>
                <div className="py-1.5 max-h-80 overflow-y-auto">
                  {MOCK_USERS.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => { switchUser(u.id); setShowSwitcher(false) }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left',
                        user?.id === u.id && 'bg-brand-600/10'
                      )}
                    >
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                        {u.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">{u.name}</p>
                        <p className="text-[10px] text-slate-500">{ROLE_LABELS[u.role]}</p>
                      </div>
                      {user?.id === u.id && (
                        <span className="text-[10px] text-brand-400 font-semibold">Active</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Notifications bell (UI only) */}
        <button className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
        </button>
      </div>
    </header>
  )
}
