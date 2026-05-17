import { useNavigate } from 'react-router-dom'
import {
  Ticket, AlertTriangle, CheckCircle2, Clock, Zap, TrendingUp,
  ArrowRight, Server, Activity, BarChart3,
} from 'lucide-react'
import { useAuthStore } from '../../../store/authStore.js'
import { useTicketStore } from '../../../store/ticketStore.js'
import { useAssetStore } from '../../../store/assetStore.js'
import { Card, CardBody } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { StatusBadge, PriorityBadge } from '../../../components/ui/Badge.jsx'
import { formatDate, timeAgo } from '../../../utils/formatDate.js'
import { TICKET_STATUS, PERMISSIONS } from '../../../utils/constants.js'
import { usePermissions } from '../../../hooks/usePermissions.js'
import { cn } from '../../../utils/cn.js'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

// Chart data
const trendData = [
  { day: 'Mon', tickets: 3 }, { day: 'Tue', tickets: 7 }, { day: 'Wed', tickets: 4 },
  { day: 'Thu', tickets: 9 }, { day: 'Fri', tickets: 5 }, { day: 'Sat', tickets: 2 },
  { day: 'Sun', tickets: 6 },
]
const COLORS = ['#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316']

function KPICard({ label, value, icon: Icon, color, change, onClick }) {
  return (
    <Card
      hover={!!onClick}
      onClick={onClick}
      className={cn('p-5 group', onClick && 'cursor-pointer')}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          {change !== undefined && (
            <p className={cn('text-xs mt-1.5 flex items-center gap-1', change >= 0 ? 'text-emerald-400' : 'text-red-400')}>
              <TrendingUp size={10} />
              {change >= 0 ? '+' : ''}{change} vs yesterday
            </p>
          )}
        </div>
        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', color)}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const tickets = useTicketStore((s) => s.tickets)
  const assets = useAssetStore((s) => s.assets)
  const { can } = usePermissions()
  
  // Compute locally to avoid Zustand infinite render loops caused by returning new array references
  const slaBreaches = tickets.filter((t) => t.isSLABreach)
  const zdTickets = tickets.filter((t) => t.status === 'ZERO_DOWNTIME_TRIGGERED' || t.zeroDowntimeTriggered)

  const statusCounts = {
    awaiting: tickets.filter((t) => t.status === TICKET_STATUS.AWAITING_VALIDATION).length,
    inRepair: tickets.filter((t) => [TICKET_STATUS.INTERNAL_REPAIR, TICKET_STATUS.IN_VENDOR_LAB, TICKET_STATUS.VENDOR_DISPATCH].includes(t.status)).length,
    rejected: tickets.filter((t) => t.status === TICKET_STATUS.IT_REJECTED || t.status === TICKET_STATUS.CLOSED_REJECTED).length,
    completed: tickets.filter((t) => t.status === TICKET_STATUS.BACK_TO_DC).length,
  }

  const pieData = [
    { name: 'Awaiting', value: statusCounts.awaiting },
    { name: 'In Repair', value: statusCounts.inRepair },
    { name: 'Rejected', value: statusCounts.rejected },
    { name: 'Completed', value: statusCounts.completed },
    { name: 'ZD Triggered', value: zdTickets.length },
  ]

  const recentTickets = [...tickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]} 👋
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">Here's your operational snapshot</p>
        </div>
        {can(PERMISSIONS.TICKET_CREATE) && (
          <Button onClick={() => navigate('/tickets/create')} leftIcon={<Ticket size={15} />}>
            Raise Defect
          </Button>
        )}
      </div>

      {/* SLA Breach Banner */}
      {slaBreaches.length > 0 && (
        <div className="sla-breach p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle size={18} className="text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-bold text-red-300">SLA Breach Detected</p>
              <p className="text-xs text-red-400/80 mt-0.5">
                {slaBreaches.length} ticket{slaBreaches.length > 1 ? 's' : ''} exceeded 24-hour validation window
              </p>
            </div>
          </div>
          <Button variant="danger" size="sm" onClick={() => navigate('/tickets?filter=sla')}>
            View Breaches
          </Button>
        </div>
      )}

      {/* Zero Downtime Alert */}
      {zdTickets.length > 0 && (
        <div className="zero-downtime-alert p-4 flex items-center justify-between">
          <div className="relative flex items-center gap-3">
            <div className="relative">
              <Zap size={18} className="text-orange-400" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-orange-400 animate-ping" />
            </div>
            <div>
              <p className="text-sm font-bold text-orange-300">Zero Downtime Alert</p>
              <p className="text-xs text-orange-400/80 mt-0.5">
                {zdTickets.length} replacement{zdTickets.length > 1 ? 's' : ''} pending — immediate action required
              </p>
            </div>
          </div>
          <Button variant="warning" size="sm" onClick={() => navigate('/superstore')}>
            Manage
          </Button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Tickets"         value={tickets.length}             icon={Ticket}         color="bg-brand-600"    change={2}  onClick={() => navigate('/tickets')} />
        <KPICard label="Awaiting Validation"   value={statusCounts.awaiting}      icon={Clock}          color="bg-amber-600"    change={1}  onClick={() => navigate('/tickets')} />
        <KPICard label="Active Repairs"        value={statusCounts.inRepair}      icon={Activity}       color="bg-violet-600"   change={-1} onClick={() => navigate('/repair/internal')} />
        <KPICard label="Total Assets"          value={assets.length}             icon={Server}         color="bg-cyan-600"     change={0}  onClick={() => navigate('/assets')} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area chart */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-bold text-slate-200">Ticket Activity</p>
              <p className="text-xs text-slate-500">Last 7 days</p>
            </div>
            <BarChart3 size={16} className="text-slate-500" />
          </div>
          <div className="w-full overflow-x-auto overflow-y-hidden">
            <BarChart width={600} height={160} data={trendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Bar dataKey="tickets" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </div>
        </Card>

        {/* Pie chart */}
        <Card className="p-5">
          <p className="text-sm font-bold text-slate-200 mb-1">Status Breakdown</p>
          <p className="text-xs text-slate-500 mb-4">Current distribution</p>
          <div className="flex justify-center w-full">
            <PieChart width={300} height={130}>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={55} dataKey="value" paddingAngle={3} isAnimationActive={false}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', fontSize: '11px' }} />
            </PieChart>
          </div>
          <div className="space-y-1.5 mt-2">
            {pieData.map((entry, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: COLORS[i] }} />
                  <span className="text-slate-400">{entry.name}</span>
                </div>
                <span className="font-semibold text-slate-200">{entry.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Tickets */}
      <Card>
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <p className="text-sm font-bold text-slate-200">Recent Tickets</p>
          <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={13} />} onClick={() => navigate('/tickets')}>
            View All
          </Button>
        </div>
        <div className="divide-y divide-surface-border">
          {recentTickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => navigate(`/tickets/${ticket.id}`)}
              className={cn(
                'flex items-center gap-4 px-5 py-3.5 hover:bg-white/[0.02] transition-colors cursor-pointer',
                ticket.isSLABreach && 'border-l-2 border-red-500'
              )}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-mono text-brand-400">{ticket.id}</span>
                  {ticket.isSLABreach && (
                    <span className="text-[9px] font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">SLA BREACH</span>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-200 truncate">{ticket.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {ticket.assetSerial} · {ticket.createdByName} · {timeAgo(ticket.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <PriorityBadge priority={ticket.priority} />
                <StatusBadge status={ticket.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
