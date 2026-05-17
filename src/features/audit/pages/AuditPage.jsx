import { useState } from 'react'
import { Shield, Filter, Search, Eye } from 'lucide-react'
import { useAuditStore } from '../../../store/auditStore.js'
import { Card, CardHeader } from '../../../components/ui/Card.jsx'
import { Input } from '../../../components/ui/Input.jsx'
import { Badge } from '../../../components/ui/Badge.jsx'
import { formatDate, timeAgo } from '../../../utils/formatDate.js'
import { cn } from '../../../utils/cn.js'

const ACTION_COLORS = {
  CREATE:   'green',
  UPDATE:   'blue',
  APPROVE:  'emerald',
  REJECT:   'red',
  DELETE:   'red',
  DISPATCH: 'cyan',
  TRIGGER:  'orange',
}

const ACTION_ICONS = {
  CREATE:   '➕',
  UPDATE:   '✏️',
  APPROVE:  '✅',
  REJECT:   '❌',
  DELETE:   '🗑️',
  DISPATCH: '🚚',
  TRIGGER:  '⚡',
}

export function AuditPage() {
  const logs = useAuditStore((s) => s.logs)
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [entityFilter, setEntityFilter] = useState('')

  const actions = [...new Set(logs.map((l) => l.action))]
  const entities = [...new Set(logs.map((l) => l.entity))]

  const filtered = logs.filter((l) => {
    if (actionFilter && l.action !== actionFilter) return false
    if (entityFilter && l.entity !== entityFilter) return false
    if (search) {
      const q = search.toLowerCase()
      if (!l.user.toLowerCase().includes(q) && !l.details.toLowerCase().includes(q) && !l.entityId.toLowerCase().includes(q)) return false
    }
    return true
  }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Shield size={20} className="text-emerald-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Audit Trail</h2>
          <p className="text-sm text-slate-400">Module H — Immutable activity log. Cannot be deleted or edited.</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-600/20 text-emerald-400 text-xs font-bold border border-emerald-500/20">{logs.length}</span>
      </div>

      {/* Immutable notice */}
      <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
        <Shield size={12} />
        <span>Audit logs are write-only. No edit or delete permissions exist for any role, including Super Admin. (BR-07)</span>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input placeholder="Search user, record, details..." leftIcon={<Search size={14} />} value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1" />
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="form-input sm:w-40">
            <option value="">All Actions</option>
            {actions.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="form-input sm:w-44">
            <option value="">All Entities</option>
            {entities.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </Card>

      {/* Audit log entries */}
      <Card>
        <CardHeader>
          <p className="text-sm font-bold text-slate-200">Activity Log ({filtered.length} entries)</p>
        </CardHeader>
        <div className="divide-y divide-surface-border">
          {filtered.map((log) => (
            <div key={log.id} className="px-5 py-3.5 hover:bg-white/[0.02] transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-surface-border flex items-center justify-center shrink-0 text-sm mt-0.5">
                  {ACTION_ICONS[log.action] || '📋'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <Badge color={ACTION_COLORS[log.action] || 'slate'}>{log.action}</Badge>
                    <span className="text-xs font-semibold text-slate-300">{log.entity}</span>
                    <span className="text-xs font-mono text-brand-400">{log.entityId}</span>
                  </div>
                  <p className="text-xs text-slate-400">{log.details}</p>

                  {/* Diff display */}
                  {log.oldValue && log.newValue && (
                    <div className="flex items-center gap-2 mt-1.5 text-xs">
                      <span className="diff-old">{log.oldValue}</span>
                      <span className="text-slate-600">→</span>
                      <span className="diff-new">{log.newValue}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-600">
                    <span>{log.user}</span>
                    <span>·</span>
                    <span>{log.role}</span>
                    <span>·</span>
                    <span>{log.ip}</span>
                    <span>·</span>
                    <span>{formatDate(log.timestamp)}</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-600 shrink-0">{timeAgo(log.timestamp)}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
