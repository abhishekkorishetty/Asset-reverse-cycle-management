import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Ticket, Server, Wrench, Truck, Building2,
  ShoppingCart, BarChart3, Shield, Settings, LogOut, ChevronRight,
  Zap,
} from 'lucide-react'
import { cn } from '../../utils/cn.js'
import { useAuthStore } from '../../store/authStore.js'
import { useTicketStore } from '../../store/ticketStore.js'
import { ROLE_LABELS, PERMISSIONS } from '../../utils/constants.js'
import { usePermissions } from '../../hooks/usePermissions.js'

const iconMap = {
  LayoutDashboard, Ticket, Server, Wrench, Truck, Building2,
  ShoppingCart, BarChart3, Shield, Settings,
}

const NAV = [
  { id: 'dashboard',   label: 'Dashboard',        path: '/',                icon: 'LayoutDashboard', end: true },
  { id: 'tickets',     label: 'Tickets',           path: '/tickets',         icon: 'Ticket',          permission: [PERMISSIONS.TICKET_VIEW_OWN, PERMISSIONS.TICKET_VIEW_ALL] },
  { id: 'assets',      label: 'Assets',            path: '/assets',          icon: 'Server',          permission: PERMISSIONS.ASSET_VIEW },
  { id: 'repair',      label: 'Internal Repair',   path: '/repair/internal', icon: 'Wrench',          permission: PERMISSIONS.INTERNAL_REPAIR_MANAGE },
  { id: 'vendor',      label: 'Vendor Workflow',   path: '/repair/vendor',   icon: 'Truck',           permission: [PERMISSIONS.VENDOR_DISPATCH, PERMISSIONS.VENDOR_RESPONSE] },
  { id: 'superstore',  label: 'Superstore',        path: '/superstore',      icon: 'Building2',       permission: PERMISSIONS.SUPERSTORE_MANAGE },
  { id: 'procurement', label: 'Procurement',       path: '/procurement',     icon: 'ShoppingCart',    permission: PERMISSIONS.PROCUREMENT_MANAGE },
  { id: 'reports',     label: 'Reports',           path: '/reports',         icon: 'BarChart3',       permission: PERMISSIONS.REPORT_VIEW },
  { id: 'audit',       label: 'Audit Trail',       path: '/audit',           icon: 'Shield',          permission: PERMISSIONS.AUDIT_VIEW },
  { id: 'admin',       label: 'Administration',    path: '/admin',           icon: 'Settings',        permission: [PERMISSIONS.ADMIN_USER_MANAGE, PERMISSIONS.ADMIN_ROLE_BUILDER, PERMISSIONS.ADMIN_FIELD_SCHEMA] },
]

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const { can } = usePermissions()
  
  const allTickets = useTicketStore((s) => s.tickets)
  const slaBreachCount = allTickets.filter((t) => t.isSLABreach).length
  const zdCount = allTickets.filter((t) => t.status === 'ZERO_DOWNTIME_TRIGGERED' || t.zeroDowntimeTriggered).length

  const filteredNav = NAV.filter((item) => {
    if (!item.permission) return true
    if (Array.isArray(item.permission)) {
      return item.permission.some((p) => can(p))
    }
    return can(item.permission)
  })

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-surface-card border-r border-surface-border flex flex-col z-40 animate-slide-in-left">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-surface-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center shrink-0">
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-sm tracking-tight">ARMS</span>
            <p className="text-[10px] text-slate-500 leading-none mt-0.5">Asset Repair & Replacement</p>
          </div>
        </div>
      </div>

      {/* Live Alerts Bar */}
      {(slaBreachCount > 0 || zdCount > 0) && (
        <div className="mx-3 mt-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
          {slaBreachCount > 0 && (
            <div className="flex items-center gap-2 text-xs text-red-400">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse shrink-0" />
              {slaBreachCount} SLA Breach{slaBreachCount > 1 ? 'es' : ''}
            </div>
          )}
          {zdCount > 0 && (
            <div className="flex items-center gap-2 text-xs text-orange-400 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse shrink-0" />
              {zdCount} Zero Downtime Alert{zdCount > 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto no-scrollbar">
        <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 pt-2 pb-1">
          Navigation
        </p>
        {filteredNav.map((item) => {
          const Icon = iconMap[item.icon]
          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                cn('nav-item', isActive && 'active')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className="shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight size={12} className="shrink-0 opacity-60" />}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* User footer */}
      <div className="p-3 border-t border-surface-border">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface-elevated">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.avatar || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-100 truncate">{user?.name}</p>
            <p className="text-[10px] text-slate-500 truncate">{ROLE_LABELS[user?.role]}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-500/10"
            title="Logout"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  )
}
