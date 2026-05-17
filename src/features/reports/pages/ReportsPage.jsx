import { BarChart3, TrendingDown, TrendingUp, Clock, Truck, XCircle, ShoppingCart, Shield } from 'lucide-react'
import { Card, CardHeader, CardBody } from '../../../components/ui/Card.jsx'
import { Badge } from '../../../components/ui/Badge.jsx'
import { useTicketStore } from '../../../store/ticketStore.js'
import { useAssetStore } from '../../../store/assetStore.js'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

const failureByType = [
  { type: 'Server', count: 8 }, { type: 'Network Switch', count: 5 },
  { type: 'UPS', count: 3 }, { type: 'Router', count: 2 }, { type: 'Storage', count: 1 },
]

const repairTurnaround = [
  { week: 'W1', internal: 18, vendor: 72 }, { week: 'W2', internal: 24, vendor: 96 },
  { week: 'W3', internal: 12, vendor: 60 }, { week: 'W4', internal: 16, vendor: 84 },
]

const vendorPerformance = [
  { vendor: 'TechFix', repaired: 8, notRepairable: 2, avgDays: 5 },
  { vendor: 'NetRepair', repaired: 4, notRepairable: 3, avgDays: 8 },
  { vendor: 'QuickServ', repaired: 12, notRepairable: 1, avgDays: 3 },
]

const slaBreachData = [
  { month: 'Jan', breaches: 3 }, { month: 'Feb', breaches: 1 },
  { month: 'Mar', breaches: 5 }, { month: 'Apr', breaches: 2 }, { month: 'May', breaches: 1 },
]

function StatCard({ label, value, sub, icon: Icon, color, trend }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className={`text-3xl font-bold mt-1 ${color || 'text-white'}`}>{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-surface-border flex items-center justify-center">
            <Icon size={18} className="text-slate-400" />
          </div>
        )}
      </div>
    </Card>
  )
}

export function ReportsPage() {
  const tickets = useTicketStore((s) => s.tickets)
  const assets = useAssetStore((s) => s.assets)

  const totalTickets = tickets.length
  const closedTickets = tickets.filter((t) => ['BACK_TO_DC', 'CLOSED_REJECTED', 'SCRAP'].includes(t.status)).length
  const vendorTickets = tickets.filter((t) => t.repairPath === 'VENDOR').length
  const slaBreaches = tickets.filter((t) => t.isSLABreach).length

  const pieData = [
    { name: 'Internal Repair', value: tickets.filter((t) => t.repairPath === 'INTERNAL').length },
    { name: 'Vendor Repair', value: vendorTickets },
    { name: 'Superstore', value: tickets.filter((t) => t.repairPath === 'SUPERSTORE').length },
    { name: 'Rejected', value: tickets.filter((t) => t.status === 'IT_REJECTED').length },
  ]

  const tooltipStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', fontSize: '12px' }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <BarChart3 size={20} className="text-brand-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Reports & Analytics</h2>
          <p className="text-sm text-slate-400">Management dashboard — operational health monitoring</p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Tickets"       value={totalTickets}   icon={BarChart3} sub="All time" />
        <StatCard label="Closed / Resolved"   value={closedTickets}  icon={TrendingUp} color="text-emerald-400" sub="Successful closures" />
        <StatCard label="SLA Breaches"        value={slaBreaches}    icon={Clock} color="text-red-400" sub=">24h validation" />
        <StatCard label="Vendor Repairs"      value={vendorTickets}  icon={Truck} color="text-cyan-400" sub="External repairs" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Asset Failure Trends */}
        <Card className="p-5">
          <p className="text-sm font-bold text-slate-200 mb-1">Asset Failure Trends</p>
          <p className="text-xs text-slate-500 mb-4">Failures by asset type</p>
          <div className="w-full overflow-x-auto overflow-y-hidden flex justify-center">
            <BarChart width={500} height={200} data={failureByType} margin={{ left: -20 }}>
              <XAxis dataKey="type" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </div>
        </Card>

        {/* Repair Path Distribution */}
        <Card className="p-5">
          <p className="text-sm font-bold text-slate-200 mb-1">Repair Path Distribution</p>
          <p className="text-xs text-slate-500 mb-4">Where tickets are routed</p>
          <div className="w-full flex justify-center">
            <PieChart width={300} height={200}>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" paddingAngle={3} isAnimationActive={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend formatter={(value) => <span className="text-xs text-slate-400">{value}</span>} />
            </PieChart>
          </div>
        </Card>

        {/* Repair Turnaround */}
        <Card className="p-5">
          <p className="text-sm font-bold text-slate-200 mb-1">Repair Turnaround Time</p>
          <p className="text-xs text-slate-500 mb-4">Average hours — Internal vs Vendor</p>
          <div className="w-full overflow-x-auto overflow-y-hidden flex justify-center">
            <LineChart width={500} height={200} data={repairTurnaround} margin={{ left: -20 }}>
              <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend formatter={(v) => <span className="text-xs text-slate-400">{v}</span>} />
              <Line type="monotone" dataKey="internal" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Internal (hrs)" isAnimationActive={false} />
              <Line type="monotone" dataKey="vendor" stroke="#06b6d4" strokeWidth={2} dot={false} name="Vendor (hrs)" isAnimationActive={false} />
            </LineChart>
          </div>
        </Card>

        {/* SLA Breach */}
        <Card className="p-5">
          <p className="text-sm font-bold text-slate-200 mb-1">SLA Breach Report</p>
          <p className="text-xs text-slate-500 mb-4">Monthly breach count</p>
          <div className="w-full overflow-x-auto overflow-y-hidden flex justify-center">
            <BarChart width={500} height={200} data={slaBreachData} margin={{ left: -20 }}>
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="breaches" fill="#ef4444" radius={[6, 6, 0, 0]} name="Breaches" isAnimationActive={false} />
            </BarChart>
          </div>
        </Card>
      </div>

      {/* Vendor Performance */}
      <Card>
        <CardHeader><p className="text-sm font-bold text-slate-200">Vendor Performance Report</p></CardHeader>
        <div className="divide-y divide-surface-border">
          <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            <div className="col-span-4">Vendor</div>
            <div className="col-span-2">Repaired</div>
            <div className="col-span-3">Not Repairable</div>
            <div className="col-span-2">Avg Days</div>
            <div className="col-span-1">Success %</div>
          </div>
          {vendorPerformance.map((v) => {
            const total = v.repaired + v.notRepairable
            const rate = Math.round((v.repaired / total) * 100)
            return (
              <div key={v.vendor} className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center">
                <div className="col-span-4 text-sm font-semibold text-slate-200">{v.vendor}</div>
                <div className="col-span-2 text-sm text-emerald-400">{v.repaired}</div>
                <div className="col-span-3 text-sm text-red-400">{v.notRepairable}</div>
                <div className="col-span-2 text-sm text-slate-300">{v.avgDays}d</div>
                <div className="col-span-1">
                  <span className={`text-xs font-bold ${rate >= 80 ? 'text-emerald-400' : rate >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{rate}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
