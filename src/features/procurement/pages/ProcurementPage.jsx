import { useState } from 'react'
import { ShoppingCart, Plus, FileText, Package, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { MOCK_PROCUREMENT } from '../../../mocks/data/index.js'
import { Card, CardHeader, CardBody } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Modal } from '../../../components/ui/Modal.jsx'
import { Input, Select, Textarea } from '../../../components/ui/Input.jsx'
import { Badge } from '../../../components/ui/Badge.jsx'
import { formatDate } from '../../../utils/formatDate.js'
import { ASSET_TYPES } from '../../../utils/constants.js'
import { cn } from '../../../utils/cn.js'

const STATUS_COLORS = { PR_RAISED: 'amber', PO_RAISED: 'blue', DELIVERED: 'green', CANCELLED: 'slate' }

function CreatePRModal({ onClose, onCreate, isLoading }) {
  const [data, setData] = useState({ assetType: '', description: '', estimatedCost: '', vendor: '', ticketRef: '' })
  const handleSubmit = () => {
    if (!data.assetType || !data.description) return toast.error('Asset type and description required')
    onCreate(data)
  }
  return (
    <Modal isOpen onClose={onClose} title="Raise Purchase Request (PR)" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={isLoading} onClick={handleSubmit}>Raise PR</Button></>}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Select label="Asset Type *" value={data.assetType} onChange={(e) => setData({ ...data, assetType: e.target.value })} required>
            <option value="">Select type</option>
            {ASSET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Input label="Related Ticket Ref" placeholder="TKT-2024-XXX" value={data.ticketRef} onChange={(e) => setData({ ...data, ticketRef: e.target.value })} />
        </div>
        <Textarea label="Description / Specification *" value={data.description} onChange={(e) => setData({ ...data, description: e.target.value })} rows={3} placeholder="Detailed spec of replacement asset needed..." required />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Estimated Cost (INR)" type="number" value={data.estimatedCost} onChange={(e) => setData({ ...data, estimatedCost: e.target.value })} placeholder="0.00" />
          <Input label="Preferred Vendor" value={data.vendor} onChange={(e) => setData({ ...data, vendor: e.target.value })} placeholder="Vendor name" />
        </div>
      </div>
    </Modal>
  )
}

export function ProcurementPage() {
  const [orders, setOrders] = useState(MOCK_PROCUREMENT)
  const [showModal, setShowModal] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleCreate = async (formData) => {
    setIsLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    const newOrder = {
      id: `proc-${Date.now()}`,
      prRef: `PR-2024-0${Math.floor(Math.random() * 900) + 100}`,
      poRef: null,
      ticketId: formData.ticketRef,
      assetType: formData.assetType,
      description: formData.description,
      estimatedCost: Number(formData.estimatedCost) || 0,
      currency: 'INR',
      status: 'PR_RAISED',
      requestedBy: 'Current User',
      vendor: formData.vendor,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setOrders([newOrder, ...orders])
    toast.success(`PR ${newOrder.prRef} raised successfully!`)
    setIsLoading(false)
    setShowModal(false)
  }

  const stats = {
    total: orders.length,
    pr_raised: orders.filter((o) => o.status === 'PR_RAISED').length,
    po_raised: orders.filter((o) => o.status === 'PO_RAISED').length,
    value: orders.reduce((sum, o) => sum + (o.estimatedCost || 0), 0),
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShoppingCart size={20} className="text-green-400" />
          <div>
            <h2 className="text-xl font-bold text-white">Procurement</h2>
            <p className="text-sm text-slate-400">Module F — Purchase requests & orders</p>
          </div>
        </div>
        <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => setShowModal(true)}>Raise PR</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.total, color: 'text-white' },
          { label: 'PR Raised', value: stats.pr_raised, color: 'text-amber-400' },
          { label: 'PO Raised', value: stats.po_raised, color: 'text-blue-400' },
          { label: 'Total Est. Value', value: `₹${stats.value.toLocaleString('en-IN')}`, color: 'text-green-400' },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <p className={cn('text-2xl font-bold', s.color)}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Orders table */}
      <Card>
        <CardHeader><p className="text-sm font-bold text-slate-200">Active Procurement Orders</p></CardHeader>
        <div className="divide-y divide-surface-border">
          {orders.map((order) => (
            <div key={order.id} className="px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-brand-400 font-semibold">{order.prRef}</span>
                    {order.poRef && <span className="text-xs font-mono text-emerald-400">{order.poRef}</span>}
                    <Badge color={STATUS_COLORS[order.status] || 'slate'}>{order.status.replace(/_/g,' ')}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-slate-200">{order.assetType}</p>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{order.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    {order.vendor && <span>🏭 {order.vendor}</span>}
                    <span>📅 {formatDate(order.createdAt, 'dd MMM yyyy')}</span>
                    {order.estimatedCost > 0 && <span>💰 ₹{order.estimatedCost.toLocaleString('en-IN')}</span>}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {order.status === 'PR_RAISED' && (
                    <Button size="xs" variant="secondary" onClick={() => {
                      setOrders(orders.map((o) => o.id === order.id ? { ...o, poRef: `PO-2024-0${Math.floor(Math.random()*900)+100}`, status: 'PO_RAISED', updatedAt: new Date().toISOString() } : o))
                      toast.success('PO raised!')
                    }}>Raise PO</Button>
                  )}
                  {order.status === 'PO_RAISED' && (
                    <Button size="xs" variant="success" onClick={() => {
                      setOrders(orders.map((o) => o.id === order.id ? { ...o, status: 'DELIVERED', updatedAt: new Date().toISOString() } : o))
                      toast.success('Marked as delivered!')
                    }}>Mark Delivered</Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {showModal && <CreatePRModal onClose={() => setShowModal(false)} onCreate={handleCreate} isLoading={isLoading} />}
    </div>
  )
}
