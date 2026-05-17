import { useState } from 'react'
import { Truck, Package, CheckCircle2, XCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useTicketStore } from '../../../store/ticketStore.js'
import { useAuthStore } from '../../../store/authStore.js'
import { Card } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Modal } from '../../../components/ui/Modal.jsx'
import { Input, Textarea } from '../../../components/ui/Input.jsx'
import { StatusBadge, Badge } from '../../../components/ui/Badge.jsx'
import { timeAgo } from '../../../utils/formatDate.js'
import { TICKET_STATUS } from '../../../utils/constants.js'
import { cn } from '../../../utils/cn.js'

function DispatchModal({ ticket, onClose, onDispatch, isLoading }) {
  const [vendor, setVendor] = useState('')
  const [tracking, setTracking] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = () => {
    if (!vendor) return toast.error('Vendor name required')
    if (!tracking) return toast.error('Tracking number required')
    onDispatch({ vendor, tracking, notes })
  }

  return (
    <Modal isOpen onClose={onClose} title="Dispatch to Vendor" size="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={isLoading} onClick={handleSubmit}>Dispatch</Button></>}>
      <div className="space-y-4">
        <Input label="Vendor / Lab Name *" value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="e.g. TechFix Solutions" required />
        <Input label="Courier Tracking Number *" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. TF-TRACK-XXXX" required />
        <Textarea label="Dispatch Notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any additional notes..." rows={2} />
      </div>
    </Modal>
  )
}

function VendorResponseModal({ ticket, onClose, onResponse, isLoading }) {
  const [decision, setDecision] = useState('')
  const [vendorNotes, setVendorNotes] = useState('')

  const handleSubmit = () => {
    if (!decision) return toast.error('Please select vendor decision')
    onResponse({ decision, vendorNotes })
  }

  return (
    <Modal isOpen onClose={onClose} title="Record Vendor Response" subtitle="BR-04: Vendor response mandatory before closing"
      size="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={isLoading} onClick={handleSubmit}>Submit Response</Button></>}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setDecision('REPAIRED')}
            className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
              decision === 'REPAIRED' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-surface-border text-slate-400 hover:border-emerald-500/40')}>
            <CheckCircle2 size={22} />
            <span className="text-xs font-bold">Repaired</span>
          </button>
          <button onClick={() => setDecision('NOT_REPAIRABLE')}
            className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
              decision === 'NOT_REPAIRABLE' ? 'border-red-500 bg-red-500/10 text-red-400' : 'border-surface-border text-slate-400 hover:border-red-500/40')}>
            <XCircle size={22} />
            <span className="text-xs font-bold">Not Repairable</span>
          </button>
        </div>
        <Textarea label="Vendor Notes" value={vendorNotes} onChange={(e) => setVendorNotes(e.target.value)} placeholder="Enter vendor assessment / comments..." rows={3} />
      </div>
    </Modal>
  )
}

export function VendorWorkflowPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const allTickets = useTicketStore((s) => s.tickets)
  const tickets = allTickets.filter((t) =>
    [TICKET_STATUS.VENDOR_DISPATCH, TICKET_STATUS.IN_VENDOR_LAB, TICKET_STATUS.IT_VALIDATED_YES].includes(t.status) && t.repairPath === 'VENDOR'
  )
  const updateTicketStatus = useTicketStore((s) => s.updateTicketStatus)
  const isLoading = useTicketStore((s) => s.isLoading)
  const [dispatchModal, setDispatchModal] = useState(null)
  const [responseModal, setResponseModal] = useState(null)

  const handleDispatch = async ({ vendor, tracking, notes }) => {
    await updateTicketStatus(dispatchModal.id, TICKET_STATUS.IN_VENDOR_LAB, `Dispatched to ${vendor}. Tracking: ${tracking}`, user, {
      vendorName: vendor, trackingNumber: tracking, dispatchDate: new Date().toISOString()
    })
    toast.success('Asset dispatched to vendor!')
    setDispatchModal(null)
  }

  const handleVendorResponse = async ({ decision, vendorNotes }) => {
    const newStatus = decision === 'REPAIRED' ? TICKET_STATUS.VENDOR_REPAIRED : TICKET_STATUS.VENDOR_NOT_REPAIRABLE
    await updateTicketStatus(responseModal.id, newStatus, `Vendor decision: ${decision}. ${vendorNotes}`, user, {
      vendorDecision: decision, vendorNotes
    })
    toast.success('Vendor response recorded!')
    setResponseModal(null)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Truck size={20} className="text-cyan-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Vendor Workflow</h2>
          <p className="text-sm text-slate-400">Module D — Dispatch, tracking & vendor response</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-cyan-600/20 text-cyan-400 text-xs font-bold border border-cyan-500/20">{tickets.length}</span>
      </div>

      {tickets.length === 0 ? (
        <Card className="py-20 text-center">
          <Truck size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-400 text-sm">No active vendor workflows</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <Card key={ticket.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                    <Truck size={16} className="text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-brand-400">{ticket.id}</span>
                      <StatusBadge status={ticket.status} />
                    </div>
                    <p className="text-sm font-bold text-slate-100 truncate">{ticket.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{ticket.assetSerial} · {ticket.assetType}</p>

                    {ticket.vendorName && (
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                        <span>🏭 {ticket.vendorName}</span>
                        {ticket.trackingNumber && <span>📦 {ticket.trackingNumber}</span>}
                        {ticket.estimatedCost && <span>💰 ${ticket.estimatedCost}</span>}
                      </div>
                    )}
                    {ticket.costApprovalCode && (
                      <p className="text-xs text-emerald-400 mt-1">✓ Cost Code: {ticket.costApprovalCode}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  {ticket.status === TICKET_STATUS.IT_VALIDATED_YES && (
                    <Button size="sm" onClick={() => setDispatchModal(ticket)}>Dispatch to Vendor</Button>
                  )}
                  {ticket.status === TICKET_STATUS.IN_VENDOR_LAB && (
                    <Button size="sm" variant="secondary" onClick={() => setResponseModal(ticket)}>Record Response</Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => navigate(`/tickets/${ticket.id}`)}>View</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {dispatchModal && <DispatchModal ticket={dispatchModal} onClose={() => setDispatchModal(null)} onDispatch={handleDispatch} isLoading={isLoading} />}
      {responseModal && <VendorResponseModal ticket={responseModal} onClose={() => setResponseModal(null)} onResponse={handleVendorResponse} isLoading={isLoading} />}
    </div>
  )
}
