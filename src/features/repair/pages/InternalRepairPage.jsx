import { useState } from 'react'
import { Wrench, CheckCircle2, Clock, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTicketStore } from '../../../store/ticketStore.js'
import { useAuthStore } from '../../../store/authStore.js'
import { Card, CardHeader, CardBody } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Modal } from '../../../components/ui/Modal.jsx'
import { Input, Textarea, Select } from '../../../components/ui/Input.jsx'
import { StatusBadge, PriorityBadge } from '../../../components/ui/Badge.jsx'
import { formatDate, timeAgo } from '../../../utils/formatDate.js'
import { TICKET_STATUS } from '../../../utils/constants.js'
import { cn } from '../../../utils/cn.js'
import { useNavigate } from 'react-router-dom'

function RepairDetailModal({ ticket, onClose, onComplete, isLoading }) {
  const [whoRepaired, setWhoRepaired] = useState('')
  const [whatDone, setWhatDone] = useState('')
  const [timeTaken, setTimeTaken] = useState('')
  const [partsUsed, setPartsUsed] = useState('')

  const handleSubmit = () => {
    if (!whoRepaired) return toast.error('Technician name is required')
    if (!whatDone) return toast.error('Description of work is required')
    if (!timeTaken) return toast.error('Time taken is required')
    onComplete({ whoRepaired, whatDone, timeTaken, partsUsed })
  }

  return (
    <Modal
      isOpen onClose={onClose} title="Close Repair — Record Details" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant="success" loading={isLoading} onClick={handleSubmit}>Mark Complete</Button></>}
    >
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          All three fields are mandatory per BR-03 before repair closure is allowed.
        </div>
        <Input label="Technician who performed repair *" placeholder="Name" value={whoRepaired} onChange={(e) => setWhoRepaired(e.target.value)} required />
        <Textarea label="What was repaired/replaced *" placeholder="Describe the work done..." rows={3} value={whatDone} onChange={(e) => setWhatDone(e.target.value)} required />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Time Taken *" placeholder="e.g. 2h 30m" value={timeTaken} onChange={(e) => setTimeTaken(e.target.value)} required />
          <Input label="Parts Used" placeholder="e.g. Battery 12V/9AH x3" value={partsUsed} onChange={(e) => setPartsUsed(e.target.value)} />
        </div>
      </div>
    </Modal>
  )
}

export function InternalRepairPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const allTickets = useTicketStore((s) => s.tickets)
  const tickets = allTickets.filter((t) => t.status === TICKET_STATUS.INTERNAL_REPAIR || t.repairPath === 'INTERNAL')
  const updateTicketStatus = useTicketStore((s) => s.updateTicketStatus)
  const isLoading = useTicketStore((s) => s.isLoading)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const handleComplete = async (repairData) => {
    await updateTicketStatus(
      selectedTicket.id,
      TICKET_STATUS.BACK_TO_DC,
      `Repair completed by ${repairData.whoRepaired}. Work: ${repairData.whatDone}. Time: ${repairData.timeTaken}.`,
      user,
      { repairDetails: repairData }
    )
    toast.success('Repair closed. Asset returned to DC/Rack.')
    setShowModal(false)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Wrench size={20} className="text-violet-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Internal Repair Queue</h2>
          <p className="text-sm text-slate-400">Module C — In-house repair tracking</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-violet-600/20 text-violet-400 text-xs font-bold border border-violet-500/20">{tickets.length}</span>
      </div>

      {tickets.length === 0 ? (
        <Card className="py-20 text-center">
          <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-3" />
          <p className="text-slate-300 font-medium">No active internal repairs</p>
          <p className="text-slate-500 text-sm mt-1">All assets are accounted for.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {tickets.map((ticket) => (
            <Card key={ticket.id} className="p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                  <Wrench size={16} className="text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-mono text-brand-400">{ticket.id}</span>
                  <p className="text-sm font-bold text-slate-100 truncate">{ticket.title}</p>
                </div>
                <StatusBadge status={ticket.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-400 mb-4">
                <div className="flex items-center gap-1.5"><User size={11} />{ticket.assignedTechnicianName || 'Unassigned'}</div>
                <div className="flex items-center gap-1.5"><Clock size={11} />{timeAgo(ticket.updatedAt)}</div>
              </div>

              {ticket.repairDetails?.description && (
                <p className="text-xs text-slate-400 bg-surface-elevated rounded-lg p-2 mb-3">{ticket.repairDetails.description}</p>
              )}

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => navigate(`/tickets/${ticket.id}`)}>View Ticket</Button>
                {ticket.status === TICKET_STATUS.INTERNAL_REPAIR && (
                  <Button variant="success" size="sm" className="flex-1" onClick={() => { setSelectedTicket(ticket); setShowModal(true) }}>
                    Close Repair
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {showModal && selectedTicket && (
        <RepairDetailModal ticket={selectedTicket} onClose={() => setShowModal(false)} onComplete={handleComplete} isLoading={isLoading} />
      )}
    </div>
  )
}
