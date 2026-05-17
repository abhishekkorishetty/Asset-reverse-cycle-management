import { useState } from 'react'
import { Building2, Zap, Package, CheckCircle2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useTicketStore } from '../../../store/ticketStore.js'
import { useAssetStore } from '../../../store/assetStore.js'
import { useAuthStore } from '../../../store/authStore.js'
import { MOCK_ASSETS } from '../../../mocks/data/index.js'
import { Card, CardHeader, CardBody } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Modal } from '../../../components/ui/Modal.jsx'
import { Select } from '../../../components/ui/Input.jsx'
import { StatusBadge, Badge } from '../../../components/ui/Badge.jsx'
import { timeAgo } from '../../../utils/formatDate.js'
import { TICKET_STATUS, ASSET_STATUS, DISPOSITION } from '../../../utils/constants.js'
import { cn } from '../../../utils/cn.js'

function DispositionModal({ ticket, onClose, onSubmit, isLoading }) {
  const [disposition, setDisposition] = useState('')
  const handleSubmit = () => {
    if (!disposition) return toast.error('Disposition is required — BR-06')
    onSubmit(disposition)
  }
  return (
    <Modal isOpen onClose={onClose} title="Final Asset Disposition" subtitle="BR-06: Required before ticket closure" size="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={isLoading} onClick={handleSubmit}>Submit Disposition</Button></>}>
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          Final disposition must be recorded before closing. This is a mandatory business rule (BR-06).
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setDisposition(DISPOSITION.BACK_IN_STOCK)}
            className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
              disposition === DISPOSITION.BACK_IN_STOCK ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-surface-border text-slate-400 hover:border-emerald-500/40')}>
            <CheckCircle2 size={24} />
            <p className="text-xs font-bold text-center">Back in Stock</p>
          </button>
          <button onClick={() => setDisposition(DISPOSITION.E_WASTE)}
            className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
              disposition === DISPOSITION.E_WASTE ? 'border-red-500 bg-red-500/10 text-red-400' : 'border-surface-border text-slate-400 hover:border-red-500/40')}>
            <AlertTriangle size={24} />
            <p className="text-xs font-bold text-center">E-Waste / Scrap</p>
          </button>
        </div>
      </div>
    </Modal>
  )
}

export function SuperstorePage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const allTickets = useTicketStore((s) => s.tickets)
  const zdTickets = allTickets.filter((t) => t.status === 'ZERO_DOWNTIME_TRIGGERED' || t.zeroDowntimeTriggered)
  const vendorReturnedTickets = allTickets.filter((t) =>
    [TICKET_STATUS.VENDOR_REPAIRED, TICKET_STATUS.VENDOR_NOT_REPAIRABLE].includes(t.status)
  )
  const updateTicketStatus = useTicketStore((s) => s.updateTicketStatus)
  const isLoading = useTicketStore((s) => s.isLoading)
  const assets = useAssetStore((s) => s.assets)
  const [dispositionModal, setDispositionModal] = useState(null)

  const inventoryByStatus = {
    ON_SHELF:      assets.filter((a) => a.status === 'ON_SHELF').length,
    IN_VENDOR_LAB: assets.filter((a) => a.status === 'IN_VENDOR_LAB').length,
    IN_REPAIR:     assets.filter((a) => a.status === 'IN_REPAIR').length,
    IN_TRANSIT:    assets.filter((a) => a.status === 'IN_TRANSIT').length,
    SCRAPPED:      assets.filter((a) => a.status === 'SCRAPPED').length,
  }

  const handleDisposition = async (disposition) => {
    const newStatus = disposition === DISPOSITION.BACK_IN_STOCK ? TICKET_STATUS.BACK_TO_DC : TICKET_STATUS.SCRAP
    await updateTicketStatus(dispositionModal.id, newStatus, `Final disposition: ${disposition}`, user, { finalDisposition: disposition })
    toast.success('Disposition recorded!')
    setDispositionModal(null)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Building2 size={20} className="text-orange-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Superstore — Zero Downtime</h2>
          <p className="text-sm text-slate-400">Module E — Replacement management & inventory</p>
        </div>
      </div>

      {/* Zero Downtime Alerts */}
      {zdTickets.length > 0 && (
        <div>
          <p className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
            <Zap size={15} className="text-orange-400" />
            Zero Downtime Pending ({zdTickets.length})
          </p>
          <div className="space-y-3">
            {zdTickets.map((ticket) => (
              <div key={ticket.id} className="zero-downtime-alert p-4 flex items-center justify-between">
                <div className="relative flex items-center gap-3">
                  <div className="relative">
                    <Zap size={20} className="text-orange-400" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-orange-400 animate-ping" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-orange-300">{ticket.id} — {ticket.title}</p>
                    <p className="text-xs text-orange-400/80">{ticket.assetSerial} · {ticket.assetType} · {timeAgo(ticket.updatedAt)}</p>
                  </div>
                </div>
                <Button size="sm" variant="warning" onClick={() => navigate(`/tickets/${ticket.id}`)}>View Ticket</Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Summary */}
      <div>
        <p className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2"><Package size={15} className="text-blue-400" />Inventory Overview</p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { key: 'ON_SHELF',      label: 'On Shelf',      color: 'text-blue-400',  bg: 'bg-blue-500/10 border-blue-500/20' },
            { key: 'IN_VENDOR_LAB', label: 'In Vendor Lab', color: 'text-cyan-400',  bg: 'bg-cyan-500/10 border-cyan-500/20' },
            { key: 'IN_REPAIR',     label: 'In Repair',     color: 'text-violet-400',bg: 'bg-violet-500/10 border-violet-500/20' },
            { key: 'IN_TRANSIT',    label: 'In Transit',    color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
            { key: 'SCRAPPED',      label: 'Scrapped',      color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/20' },
          ].map(({ key, label, color, bg }) => (
            <Card key={key} className={cn('p-4 border', bg)}>
              <p className={cn('text-2xl font-bold', color)}>{inventoryByStatus[key]}</p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Asset Inventory Grid */}
      <Card>
        <CardHeader><p className="text-sm font-bold text-slate-200">All Superstore Assets</p></CardHeader>
        <div className="divide-y divide-surface-border">
          <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            <div className="col-span-3">Serial</div>
            <div className="col-span-3">Asset</div>
            <div className="col-span-3">Location</div>
            <div className="col-span-3">Status</div>
          </div>
          {assets.map((asset) => (
            <div key={asset.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 px-5 py-3 hover:bg-white/[0.02] transition-colors">
              <div className="col-span-3 font-mono text-xs text-brand-400">{asset.serialNumber}</div>
              <div className="col-span-3 text-sm text-slate-200">{asset.make} {asset.model}</div>
              <div className="col-span-3 text-xs text-slate-400 truncate">{asset.location}</div>
              <div className="col-span-3"><Badge color={{ OPERATIONAL:'green', FAULTY:'red', IN_REPAIR:'purple', IN_VENDOR_LAB:'cyan', ON_SHELF:'blue', IN_TRANSIT:'amber', SCRAPPED:'slate' }[asset.status] || 'slate'}>{asset.status.replace(/_/g,' ')}</Badge></div>
            </div>
          ))}
        </div>
      </Card>

      {/* Vendor returned — disposition required */}
      {vendorReturnedTickets.length > 0 && (
        <div>
          <p className="text-sm font-bold text-slate-200 mb-3">Pending Disposition (BR-06)</p>
          <div className="space-y-3">
            {vendorReturnedTickets.map((ticket) => (
              <Card key={ticket.id} className="p-4 border-amber-500/20 flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono text-brand-400">{ticket.id}</p>
                  <p className="text-sm font-bold text-slate-100">{ticket.title}</p>
                  <StatusBadge status={ticket.status} className="mt-1" />
                </div>
                <Button size="sm" variant="warning" onClick={() => setDispositionModal(ticket)}>Record Disposition</Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {dispositionModal && (
        <DispositionModal ticket={dispositionModal} onClose={() => setDispositionModal(null)} onSubmit={handleDisposition} isLoading={isLoading} />
      )}
    </div>
  )
}
