import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Filter, AlertTriangle, ChevronRight } from 'lucide-react'
import { useTicketStore } from '../../../store/ticketStore.js'
import { Card } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Input } from '../../../components/ui/Input.jsx'
import { StatusBadge, PriorityBadge } from '../../../components/ui/Badge.jsx'
import { timeAgo } from '../../../utils/formatDate.js'
import { TICKET_STATUS, TICKET_STATUS_LABELS } from '../../../utils/constants.js'
import { cn } from '../../../utils/cn.js'
import { usePermissions } from '../../../hooks/usePermissions.js'
import { PERMISSIONS } from '../../../utils/constants.js'

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  ...Object.entries(TICKET_STATUS_LABELS).map(([value, label]) => ({ value, label })),
]

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priorities' },
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'HIGH',     label: 'High' },
  { value: 'MEDIUM',   label: 'Medium' },
  { value: 'LOW',      label: 'Low' },
]

export function TicketListPage() {
  const navigate = useNavigate()
  const { can } = usePermissions()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [showSLAOnly, setShowSLAOnly] = useState(false)

  const tickets = useTicketStore((s) => s.tickets)

  const filtered = tickets.filter((t) => {
    if (showSLAOnly && !t.isSLABreach) return false
    if (statusFilter && t.status !== statusFilter) return false
    if (priorityFilter && t.priority !== priorityFilter) return false
    if (search) {
      const q = search.toLowerCase()
      if (
        !t.id.toLowerCase().includes(q) &&
        !t.title.toLowerCase().includes(q) &&
        !(t.assetSerial || '').toLowerCase().includes(q)
      )
        return false
    }
    return true
  })

  const slaCount = tickets.filter((t) => t.isSLABreach).length

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-white">Tickets</h2>
          <span className="px-2.5 py-1 rounded-full bg-brand-600/20 text-brand-400 text-xs font-bold border border-brand-500/20">
            {filtered.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {slaCount > 0 && (
            <Button
              variant={showSLAOnly ? 'danger' : 'ghost'}
              size="sm"
              leftIcon={<AlertTriangle size={13} />}
              onClick={() => setShowSLAOnly(!showSLAOnly)}
            >
              SLA Breach ({slaCount})
            </Button>
          )}
          {can(PERMISSIONS.TICKET_CREATE) && (
            <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => navigate('/tickets/create')}>
              Raise Defect
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Search by ticket ID, title, serial..."
            leftIcon={<Search size={14} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-input sm:w-52"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="form-input sm:w-40"
          >
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Ticket list */}
      <Card>
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-slate-400 text-sm">No tickets match your filters.</p>
            <button onClick={() => { setSearch(''); setStatusFilter(''); setPriorityFilter(''); setShowSLAOnly(false) }}
              className="text-brand-400 text-sm mt-2 hover:underline">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {/* Table header */}
            <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
              <div className="col-span-1">ID</div>
              <div className="col-span-4">Title / Asset</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1">Priority</div>
              <div className="col-span-2">Created By</div>
              <div className="col-span-1">Age</div>
              <div className="col-span-1" />
            </div>

            {filtered.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => navigate(`/tickets/${ticket.id}`)}
                className={cn(
                  'grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center px-5 py-4',
                  'hover:bg-white/[0.02] transition-colors cursor-pointer',
                  ticket.isSLABreach && 'border-l-2 border-red-500 bg-red-500/[0.03]'
                )}
              >
                <div className="col-span-1">
                  <span className="text-xs font-mono text-brand-400 font-semibold">{ticket.id}</span>
                  {ticket.isSLABreach && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <AlertTriangle size={9} className="text-red-400" />
                      <span className="text-[9px] text-red-400 font-bold">SLA</span>
                    </div>
                  )}
                </div>
                <div className="col-span-4">
                  <p className="text-sm font-semibold text-slate-100 truncate">{ticket.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{ticket.assetSerial} · {ticket.assetType}</p>
                </div>
                <div className="col-span-2">
                  <StatusBadge status={ticket.status} />
                </div>
                <div className="col-span-1">
                  <PriorityBadge priority={ticket.priority} />
                </div>
                <div className="col-span-2 text-xs text-slate-400">{ticket.createdByName}</div>
                <div className="col-span-1 text-xs text-slate-500">{timeAgo(ticket.createdAt)}</div>
                <div className="col-span-1 flex justify-end">
                  <ChevronRight size={14} className="text-slate-600" />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
