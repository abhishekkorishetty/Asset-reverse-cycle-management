import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Server, ChevronRight } from 'lucide-react'
import { useAssetStore } from '../../../store/assetStore.js'
import { Card } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Input } from '../../../components/ui/Input.jsx'
import { Badge } from '../../../components/ui/Badge.jsx'
import { ASSET_TYPES, ASSET_STATUS } from '../../../utils/constants.js'
import { timeAgo } from '../../../utils/formatDate.js'
import { cn } from '../../../utils/cn.js'
import { usePermissions } from '../../../hooks/usePermissions.js'
import { PERMISSIONS } from '../../../utils/constants.js'

const STATUS_COLORS = {
  OPERATIONAL:   'green',
  FAULTY:        'red',
  IN_REPAIR:     'purple',
  IN_VENDOR_LAB: 'cyan',
  ON_SHELF:      'blue',
  IN_TRANSIT:    'amber',
  SCRAPPED:      'slate',
}

export function AssetListPage() {
  const navigate = useNavigate()
  const { can } = usePermissions()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const assets = useAssetStore((s) => s.assets)

  const filtered = assets.filter((a) => {
    if (statusFilter && a.status !== statusFilter) return false
    if (typeFilter && a.assetType !== typeFilter) return false
    if (search) {
      const q = search.toLowerCase()
      if (!a.serialNumber.toLowerCase().includes(q) && !a.assetTag.toLowerCase().includes(q) && !a.assetType.toLowerCase().includes(q)) return false
    }
    return true
  })

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-white">Asset Registry</h2>
          <span className="px-2.5 py-1 rounded-full bg-cyan-600/20 text-cyan-400 text-xs font-bold border border-cyan-500/20">{filtered.length}</span>
        </div>
        {can(PERMISSIONS.ASSET_REGISTER) && (
          <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => navigate('/assets/register')}>Register Asset</Button>
        )}
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input placeholder="Search by serial, tag, type..." leftIcon={<Search size={14} />} value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input sm:w-48">
            <option value="">All Statuses</option>
            {Object.entries(ASSET_STATUS).map(([k, v]) => (
              <option key={k} value={v}>{v.replace(/_/g, ' ')}</option>
            ))}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-input sm:w-44">
            <option value="">All Types</option>
            {ASSET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((asset) => (
          <Card key={asset.id} hover onClick={() => navigate(`/assets/${asset.id}`)} className="p-5 cursor-pointer group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-surface-border flex items-center justify-center">
                <Server size={18} className="text-slate-400" />
              </div>
              <Badge color={STATUS_COLORS[asset.status] || 'slate'}>{asset.status.replace(/_/g, ' ')}</Badge>
            </div>
            <p className="font-mono text-xs text-brand-400 font-semibold">{asset.serialNumber}</p>
            <p className="text-sm font-bold text-slate-100 mt-0.5">{asset.make} {asset.model}</p>
            <p className="text-xs text-slate-500 mt-0.5">{asset.assetType} · {asset.assetTag}</p>
            <div className="mt-3 pt-3 border-t border-surface-border flex items-center justify-between">
              <p className="text-[10px] text-slate-600 truncate">{asset.location}</p>
              <ChevronRight size={12} className="text-slate-600 group-hover:text-brand-400 transition-colors" />
            </div>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <Server size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-400 text-sm">No assets found matching your filters.</p>
        </div>
      )}
    </div>
  )
}
