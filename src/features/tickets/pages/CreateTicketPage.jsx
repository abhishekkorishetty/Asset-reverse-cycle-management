import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Scan } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTicketStore } from '../../../store/ticketStore.js'
import { useAuthStore } from '../../../store/authStore.js'
import { useAssetStore } from '../../../store/assetStore.js'
import { Card, CardBody, CardHeader } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Input, Textarea, Select } from '../../../components/ui/Input.jsx'
import { ASSET_TYPES } from '../../../utils/constants.js'

const schema = z.object({
  assetSerial: z.string().min(1, 'Asset serial number is required'),
  assetTag:    z.string().min(1, 'Asset tag is required'),
  assetType:   z.string().min(1, 'Asset type is required'),
  title:       z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Please describe the fault in detail (min 20 chars)'),
  symptoms:    z.string().min(5, 'Symptoms are required'),
  priority:    z.string().min(1, 'Priority is required'),
})

export function CreateTicketPage() {
  const navigate = useNavigate()
  const createTicket = useTicketStore((s) => s.createTicket)
  const isLoading = useTicketStore((s) => s.isLoading)
  const user = useAuthStore((s) => s.user)
  const assets = useAssetStore((s) => s.assets)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { priority: 'MEDIUM' },
  })

  const watchSerial = watch('assetSerial')

  // Auto-populate asset fields from registry
  const handleSerialChange = (e) => {
    const serial = e.target.value
    const found = assets.find((a) => a.serialNumber === serial)
    if (found) {
      setValue('assetTag', found.assetTag)
      setValue('assetType', found.assetType)
    }
  }

  const onSubmit = async (data) => {
    const result = await createTicket(data, user)
    if (result.success) {
      toast.success(`Ticket ${result.ticketId} created successfully!`)
      navigate(`/tickets/${result.ticketId}`)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={14} />} onClick={() => navigate('/tickets')}>
          Back
        </Button>
        <div>
          <h2 className="text-xl font-bold text-white">Raise Asset Defect</h2>
          <p className="text-sm text-slate-400">Creates ticket with status: Awaiting Validation</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Asset Identification */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Scan size={15} className="text-brand-400" />
              <p className="text-sm font-bold text-slate-200">Asset Identification</p>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Scan barcode or enter serial number manually</p>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Serial Number"
                placeholder="e.g. SRV-2024-001"
                required
                error={errors.assetSerial?.message}
                hint="Scan barcode or type manually"
                {...register('assetSerial', { onChange: handleSerialChange })}
              />
              <Input
                label="Asset Tag"
                placeholder="e.g. TAG-A001"
                required
                error={errors.assetTag?.message}
                {...register('assetTag')}
              />
            </div>
            <Select
              label="Asset Type"
              required
              error={errors.assetType?.message}
              {...register('assetType')}
            >
              <option value="">Select asset type</option>
              {ASSET_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </CardBody>
        </Card>

        {/* Fault Details */}
        <Card>
          <CardHeader>
            <p className="text-sm font-bold text-slate-200">Fault Details</p>
          </CardHeader>
          <CardBody className="space-y-4">
            <Input
              label="Ticket Title"
              placeholder="Brief description of the fault"
              required
              error={errors.title?.message}
              {...register('title')}
            />
            <Textarea
              label="Detailed Description"
              placeholder="Describe the fault in full detail — what happened, when, any error messages..."
              rows={4}
              required
              error={errors.description?.message}
              {...register('description')}
            />
            <Textarea
              label="Observed Symptoms"
              placeholder="e.g. Amber LED, no POST, error codes..."
              rows={2}
              required
              error={errors.symptoms?.message}
              {...register('symptoms')}
            />
            <Select label="Priority" required error={errors.priority?.message} {...register('priority')}>
              <option value="CRITICAL">🔴 Critical — Immediate action required</option>
              <option value="HIGH">🟠 High — Same day resolution</option>
              <option value="MEDIUM">🟡 Medium — Within 48 hours</option>
              <option value="LOW">⚪ Low — Next available slot</option>
            </Select>
          </CardBody>
        </Card>

        {/* Business Rule Notice */}
        <div className="p-4 rounded-xl bg-brand-500/5 border border-brand-500/20 text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-brand-400">Business Rules Applied:</p>
          <p>• One active ticket per asset — system will reject if asset already has an open ticket</p>
          <p>• Ticket will enter <strong className="text-slate-300">Awaiting Validation</strong> status immediately</p>
          <p>• IT Validation team has <strong className="text-slate-300">24 hours</strong> to act before SLA breach</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={() => navigate('/tickets')}>
            Cancel
          </Button>
          <Button type="submit" loading={isLoading}>
            Submit Defect Ticket
          </Button>
        </div>
      </form>
    </div>
  )
}
