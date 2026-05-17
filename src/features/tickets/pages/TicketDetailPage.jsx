import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Clock, User, MapPin, AlertTriangle, CheckCircle2,
  XCircle, Wrench, Truck, Building2, History, FileText,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useTicketStore } from '../../../store/ticketStore.js'
import { useAuthStore } from '../../../store/authStore.js'
import { usePermissions } from '../../../hooks/usePermissions.js'
import { useSLATimer } from '../../../hooks/useSLATimer.js'
import { Card, CardBody, CardHeader } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Modal } from '../../../components/ui/Modal.jsx'
import { Input, Textarea, Select } from '../../../components/ui/Input.jsx'
import { StatusBadge, PriorityBadge, Badge } from '../../../components/ui/Badge.jsx'
import { formatDate, timeAgo } from '../../../utils/formatDate.js'
import { PERMISSIONS, TICKET_STATUS } from '../../../utils/constants.js'
import { cn } from '../../../utils/cn.js'
import { useForm } from 'react-hook-form'

// ============ Validation Gate Modal ============
function ValidationGateModal({ ticket, onClose, onSubmit, isLoading }) {
  const [decision, setDecision] = useState(null)
  const [repairPath, setRepairPath] = useState('')
  const [estimatedCost, setEstimatedCost] = useState('')
  const [costCode, setCostCode] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  const needsCostCode = repairPath === 'VENDOR' && Number(estimatedCost) > 500

  const handleSubmit = () => {
    if (!decision) return toast.error('Please select YES or NO')
    if (decision === 'NO' && !rejectionReason) return toast.error('Rejection reason is required')
    if (decision === 'YES' && !repairPath) return toast.error('Please select a repair path')
    if (needsCostCode && !costCode) return toast.error('Cost Approval Code is required for vendor repairs over $500')

    onSubmit(decision, {
      repairPath: decision === 'YES' ? repairPath : undefined,
      estimatedCost: Number(estimatedCost) || undefined,
      costApprovalCode: costCode || undefined,
      reason: rejectionReason,
    })
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="IT Validation Gate"
      subtitle={`Ticket ${ticket.id} — ${ticket.title}`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            variant={decision === 'YES' ? 'success' : decision === 'NO' ? 'danger' : 'primary'}
            loading={isLoading}
            onClick={handleSubmit}
          >
            Submit Decision
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* YES / NO Decision */}
        <div>
          <p className="form-label">Validation Decision *</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setDecision('YES')}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                decision === 'YES'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                  : 'border-surface-border hover:border-emerald-500/40 text-slate-400'
              )}
            >
              <CheckCircle2 size={24} />
              <div className="text-center">
                <p className="font-bold text-sm">YES — Valid</p>
                <p className="text-[10px] opacity-70">Repair / Superstore</p>
              </div>
            </button>
            <button
              onClick={() => setDecision('NO')}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                decision === 'NO'
                  ? 'border-red-500 bg-red-500/10 text-red-400'
                  : 'border-surface-border hover:border-red-500/40 text-slate-400'
              )}
            >
              <XCircle size={24} />
              <div className="text-center">
                <p className="font-bold text-sm">NO — Reject</p>
                <p className="text-[10px] opacity-70">Close with reason</p>
              </div>
            </button>
          </div>
        </div>

        {/* YES path */}
        {decision === 'YES' && (
          <div className="space-y-4 animate-slide-up">
            <div>
              <p className="form-label">Repair Path *</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'INTERNAL', icon: Wrench, label: 'Internal Repair' },
                  { key: 'VENDOR',   icon: Truck,  label: 'Vendor Repair' },
                  { key: 'SUPERSTORE', icon: Building2, label: 'Superstore (ZD)' },
                ].map(({ key, icon: Icon, label }) => (
                  <button
                    key={key}
                    onClick={() => setRepairPath(key)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-xs',
                      repairPath === key
                        ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                        : 'border-surface-border hover:border-brand-500/30 text-slate-400'
                    )}
                  >
                    <Icon size={16} />
                    <span className="font-medium text-center leading-tight">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {repairPath && repairPath !== 'SUPERSTORE' && (
              <Input
                label="Estimated Repair Cost ($)"
                type="number"
                placeholder="0.00"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
                hint={repairPath === 'VENDOR' && Number(estimatedCost) > 500 ? '⚠️ Cost > $500 — Cost Approval Code required' : ''}
              />
            )}

            {needsCostCode && (
              <Input
                label="Cost Approval Code *"
                placeholder="e.g. CAC-2024-XXXX"
                value={costCode}
                onChange={(e) => setCostCode(e.target.value)}
                hint="Mandatory for vendor repairs exceeding $500"
              />
            )}
          </div>
        )}

        {/* NO path */}
        {decision === 'NO' && (
          <div className="animate-slide-up">
            <label className="form-label">Rejection Reason * <span className="text-red-400">(mandatory)</span></label>
            <textarea
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide a detailed reason for rejection..."
              className="form-input resize-none w-full"
            />
          </div>
        )}
      </div>
    </Modal>
  )
}

// ============ Main Ticket Detail Page ============
export function TicketDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can, user: currentUser } = usePermissions()
  const user = useAuthStore((s) => s.user)

  const ticket = useTicketStore((s) => s.tickets.find((t) => t.id === id))
  const validateTicket = useTicketStore((s) => s.validateTicket)
  const updateTicketStatus = useTicketStore((s) => s.updateTicketStatus)
  const isLoading = useTicketStore((s) => s.isLoading)

  const [showValidationModal, setShowValidationModal] = useState(false)

  const sla = useSLATimer(ticket?.createdAt, ticket?.status)

  if (!ticket) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400">Ticket not found.</p>
        <Button variant="ghost" className="mt-4" onClick={() => navigate('/tickets')}>Back to Tickets</Button>
      </div>
    )
  }

  const handleValidation = async (decision, details) => {
    await validateTicket(ticket.id, decision, details, user)
    toast.success(`Ticket ${decision === 'YES' ? 'validated' : 'rejected'} successfully`)
    setShowValidationModal(false)
  }

  const handleStatusUpdate = async (newStatus, notes) => {
    await updateTicketStatus(ticket.id, newStatus, notes, user)
    toast.success('Ticket status updated')
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={14} />} onClick={() => navigate('/tickets')}>
          Back
        </Button>
        <span className="text-slate-600">/</span>
        <span className="text-xs font-mono text-brand-400 font-semibold">{ticket.id}</span>
      </div>

      {/* SLA Breach Banner */}
      {sla.isBreach && (
        <div className="sla-breach p-4 rounded-2xl flex items-center gap-3">
          <AlertTriangle size={18} className="text-red-400 shrink-0" />
          <div>
            <p className="text-sm font-bold text-red-300">SLA Breach — Immediate Action Required</p>
            <p className="text-xs text-red-400/80">This ticket has exceeded the 24-hour validation window by {sla.elapsed - 24}h</p>
          </div>
        </div>
      )}

      {/* Ticket Header */}
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-mono text-brand-400 font-bold">{ticket.id}</span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <h1 className="text-xl font-bold text-white">{ticket.title}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><User size={11} /> {ticket.createdByName}</span>
              <span className="flex items-center gap-1"><Clock size={11} /> {formatDate(ticket.createdAt)}</span>
              <span className="flex items-center gap-1"><MapPin size={11} /> {ticket.assetType} — {ticket.assetSerial}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 shrink-0">
            {can(PERMISSIONS.TICKET_VALIDATE) && ticket.status === TICKET_STATUS.AWAITING_VALIDATION && (
              <Button variant="primary" size="sm" onClick={() => setShowValidationModal(true)}>
                Validate Ticket
              </Button>
            )}
            {ticket.status === TICKET_STATUS.INTERNAL_REPAIR && can(PERMISSIONS.INTERNAL_REPAIR_MANAGE) && (
              <Button
                variant="success"
                size="sm"
                onClick={() => handleStatusUpdate(TICKET_STATUS.BACK_TO_DC, 'Repair completed. Asset returned to DC floor.')}
              >
                Mark Repair Complete
              </Button>
            )}
            {ticket.status === TICKET_STATUS.IN_VENDOR_LAB && can(PERMISSIONS.VENDOR_RESPONSE) && (
              <div className="flex flex-col gap-1.5">
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleStatusUpdate(TICKET_STATUS.VENDOR_REPAIRED, 'Vendor confirmed repair completed.')}
                >
                  Vendor Repaired
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleStatusUpdate(TICKET_STATUS.VENDOR_NOT_REPAIRABLE, 'Vendor confirmed unrepairable. Scrap initiated.')}
                >
                  Not Repairable
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardHeader><p className="text-sm font-bold text-slate-200">Fault Description</p></CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="form-label">Description</p>
                <p className="text-sm text-slate-300 leading-relaxed">{ticket.description}</p>
              </div>
              <div>
                <p className="form-label">Observed Symptoms</p>
                <p className="text-sm text-slate-300">{ticket.symptoms}</p>
              </div>
            </CardBody>
          </Card>

          {/* Vendor / Repair details */}
          {ticket.repairPath && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  {ticket.repairPath === 'VENDOR' ? <Truck size={14} className="text-cyan-400" /> : <Wrench size={14} className="text-violet-400" />}
                  <p className="text-sm font-bold text-slate-200">
                    {ticket.repairPath === 'VENDOR' ? 'Vendor Details' : ticket.repairPath === 'INTERNAL' ? 'Internal Repair Details' : 'Superstore Details'}
                  </p>
                </div>
              </CardHeader>
              <CardBody className="grid grid-cols-2 gap-4 text-sm">
                {ticket.repairPath === 'VENDOR' && (
                  <>
                    {ticket.vendorName && <div><p className="form-label">Vendor</p><p className="text-slate-200">{ticket.vendorName}</p></div>}
                    {ticket.trackingNumber && <div><p className="form-label">Tracking #</p><p className="text-slate-200 font-mono">{ticket.trackingNumber}</p></div>}
                    {ticket.estimatedCost && <div><p className="form-label">Est. Cost</p><p className="text-slate-200">${ticket.estimatedCost}</p></div>}
                    {ticket.costApprovalCode && <div><p className="form-label">Cost Approval Code</p><p className="text-emerald-400 font-mono">{ticket.costApprovalCode}</p></div>}
                  </>
                )}
                {ticket.repairPath === 'INTERNAL' && (
                  <>
                    {ticket.assignedTechnicianName && <div><p className="form-label">Assigned To</p><p className="text-slate-200">{ticket.assignedTechnicianName}</p></div>}
                    {ticket.repairDetails?.description && <div className="col-span-2"><p className="form-label">Repair Work</p><p className="text-slate-300">{ticket.repairDetails.description}</p></div>}
                  </>
                )}
                {ticket.rejectionReason && (
                  <div className="col-span-2">
                    <p className="form-label">Rejection Reason</p>
                    <p className="text-red-300 text-sm leading-relaxed border border-red-500/20 bg-red-500/5 p-3 rounded-xl">{ticket.rejectionReason}</p>
                  </div>
                )}
              </CardBody>
            </Card>
          )}

          {/* SLA Progress */}
          {ticket.status === TICKET_STATUS.AWAITING_VALIDATION && (
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-400">SLA Countdown (24h Validation Window)</p>
                <span className={cn('text-xs font-bold', sla.isBreach ? 'text-red-400' : 'text-slate-300')}>
                  {sla.isBreach ? `BREACH +${sla.elapsed - 24}h` : `${sla.remaining}h remaining`}
                </span>
              </div>
              <div className="w-full bg-surface-elevated rounded-full h-2">
                <div
                  className={cn('h-2 rounded-full transition-all', sla.isBreach ? 'bg-red-500' : sla.percentage > 75 ? 'bg-amber-500' : 'bg-brand-500')}
                  style={{ width: `${Math.min(100, sla.percentage)}%` }}
                />
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar info */}
        <div className="space-y-5">
          {/* Asset Info */}
          <Card>
            <CardHeader><p className="text-sm font-bold text-slate-200 flex items-center gap-2"><FileText size={13} /> Asset Info</p></CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div><p className="form-label">Serial Number</p><p className="text-slate-200 font-mono">{ticket.assetSerial}</p></div>
              <div><p className="form-label">Asset Tag</p><p className="text-slate-200 font-mono">{ticket.assetTag}</p></div>
              <div><p className="form-label">Asset Type</p><p className="text-slate-200">{ticket.assetType}</p></div>
            </CardBody>
          </Card>

          {/* Audit Timeline */}
          <Card>
            <CardHeader><p className="text-sm font-bold text-slate-200 flex items-center gap-2"><History size={13} /> Activity Timeline</p></CardHeader>
            <CardBody className="space-y-0">
              {[...ticket.timeline].reverse().map((item, idx) => (
                <div key={item.id} className="timeline-item text-xs">
                  <div className={cn(
                    'absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold',
                    idx === 0 ? 'bg-brand-600 text-white' : 'bg-surface-elevated border border-surface-border text-slate-400'
                  )}>
                    {idx === 0 ? '●' : ticket.timeline.length - idx}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-200">{item.action}</p>
                    <p className="text-slate-500 mt-0.5">{item.user} · {item.role}</p>
                    {item.notes && <p className="text-slate-400 mt-1 leading-relaxed">{item.notes}</p>}
                    <p className="text-slate-600 mt-1">{timeAgo(item.timestamp)}</p>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Validation Gate Modal */}
      {showValidationModal && (
        <ValidationGateModal
          ticket={ticket}
          onClose={() => setShowValidationModal(false)}
          onSubmit={handleValidation}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
