import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Server, Clock, MapPin, Tag } from 'lucide-react'
import { useAssetStore } from '../../../store/assetStore.js'
import { useTicketStore } from '../../../store/ticketStore.js'
import { Card, CardHeader, CardBody } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Badge, StatusBadge } from '../../../components/ui/Badge.jsx'
import { formatDate, timeAgo } from '../../../utils/formatDate.js'

const STATUS_COLORS = { OPERATIONAL:'green', FAULTY:'red', IN_REPAIR:'purple', IN_VENDOR_LAB:'cyan', ON_SHELF:'blue', IN_TRANSIT:'amber', SCRAPPED:'slate' }

export function AssetDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const asset = useAssetStore((s) => s.assets.find((a) => a.id === id))
  const allTickets = useTicketStore((s) => s.tickets)
  const tickets = allTickets.filter((t) => t.assetId === id)

  if (!asset) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Asset not found.</p>
      <Button variant="ghost" className="mt-4" onClick={() => navigate('/assets')}>Back</Button>
    </div>
  )

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={14} />} onClick={() => navigate('/assets')}>Back</Button>
        <span className="text-slate-600">/</span>
        <span className="text-xs font-mono text-brand-400">{asset.serialNumber}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Card className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-surface-elevated border border-surface-border flex items-center justify-center shrink-0">
                <Server size={24} className="text-slate-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge color={STATUS_COLORS[asset.status] || 'slate'}>{asset.status.replace(/_/g, ' ')}</Badge>
                </div>
                <h1 className="text-xl font-bold text-white">{asset.make} {asset.model}</h1>
                <p className="text-slate-400 text-sm mt-0.5">{asset.assetType}</p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader><p className="text-sm font-bold text-slate-200">Asset Details</p></CardHeader>
            <CardBody className="grid grid-cols-2 gap-5 text-sm">
              <div><p className="form-label">Serial Number</p><p className="text-slate-200 font-mono">{asset.serialNumber}</p></div>
              <div><p className="form-label">Asset Tag</p><p className="text-slate-200 font-mono">{asset.assetTag}</p></div>
              <div><p className="form-label">Asset Type</p><p className="text-slate-200">{asset.assetType}</p></div>
              <div><p className="form-label">Location</p><p className="text-slate-200">{asset.location}</p></div>
              <div><p className="form-label">Make</p><p className="text-slate-200">{asset.make}</p></div>
              <div><p className="form-label">Model</p><p className="text-slate-200">{asset.model}</p></div>
              <div><p className="form-label">Purchase Date</p><p className="text-slate-200">{formatDate(asset.purchaseDate, 'dd MMM yyyy')}</p></div>
              <div><p className="form-label">Warranty Expiry</p><p className="text-slate-200">{formatDate(asset.warrantyExpiry, 'dd MMM yyyy')}</p></div>
            </CardBody>
          </Card>

          {/* Custom Fields */}
          {Object.keys(asset.customFields || {}).length > 0 && (
            <Card>
              <CardHeader><p className="text-sm font-bold text-slate-200">Custom Fields</p></CardHeader>
              <CardBody className="grid grid-cols-2 gap-4 text-sm">
                {Object.entries(asset.customFields).map(([k, v]) => (
                  <div key={k}><p className="form-label">{k}</p><p className="text-slate-200">{v}</p></div>
                ))}
              </CardBody>
            </Card>
          )}
        </div>

        {/* Ticket History */}
        <div>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-slate-200">Ticket History</p>
                <span className="px-2 py-0.5 text-xs font-bold text-brand-400 bg-brand-600/20 rounded-full">{tickets.length}</span>
              </div>
            </CardHeader>
            <CardBody className="space-y-3 p-3">
              {tickets.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No tickets for this asset</p>
              ) : tickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => navigate(`/tickets/${t.id}`)}
                  className="p-3 rounded-xl bg-surface-elevated border border-surface-border hover:border-slate-500 cursor-pointer transition-colors"
                >
                  <p className="text-xs font-mono text-brand-400">{t.id}</p>
                  <p className="text-xs font-semibold text-slate-200 mt-0.5 truncate">{t.title}</p>
                  <StatusBadge status={t.status} className="mt-1.5 text-[10px]" />
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
