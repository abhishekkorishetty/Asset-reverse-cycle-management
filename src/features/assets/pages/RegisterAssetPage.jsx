import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAssetStore } from '../../../store/assetStore.js'
import { Button } from '../../../components/ui/Button.jsx'
import { Input, Select } from '../../../components/ui/Input.jsx'
import { Card, CardBody } from '../../../components/ui/Card.jsx'
import { ASSET_TYPES } from '../../../utils/constants.js'

const schema = z.object({
  serialNumber: z.string().min(1, 'Serial Number is required'),
  assetTag: z.string().min(1, 'Asset Tag is required'),
  assetType: z.string().min(1, 'Asset Type is required'),
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  location: z.string().min(1, 'Location is required'),
  purchaseDate: z.string().min(1, 'Purchase Date is required'),
  warrantyExpiry: z.string().min(1, 'Warranty Expiry Date is required'),
})

export function RegisterAssetPage() {
  const navigate = useNavigate()
  const registerAsset = useAssetStore((s) => s.registerAsset)
  const isLoading = useAssetStore((s) => s.isLoading)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      purchaseDate: new Date().toISOString().split('T')[0],
      warrantyExpiry: new Date(new Date().setFullYear(new Date().getFullYear() + 3)).toISOString().split('T')[0],
    }
  })

  const onSubmit = async (data) => {
    // Convert date strings to ISO strings for consistency
    const formattedData = {
      ...data,
      purchaseDate: new Date(data.purchaseDate).toISOString(),
      warrantyExpiry: new Date(data.warrantyExpiry).toISOString(),
    }

    const result = await registerAsset(formattedData)
    if (result.success) {
      toast.success('Asset registered successfully!')
      navigate('/assets')
    } else {
      toast.error('Failed to register asset')
    }
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={14} />} onClick={() => navigate('/assets')}>
          Back to Registry
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Register New Asset</h1>
          <p className="text-sm text-slate-400 mt-1">Add a new hardware asset to the central registry.</p>
        </div>
      </div>

      <Card>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-surface-border pb-2">Identification</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Serial Number *"
                  placeholder="e.g. SRV-2024-001"
                  error={errors.serialNumber?.message}
                  {...register('serialNumber')}
                />
                <Input
                  label="Asset Tag *"
                  placeholder="e.g. TAG-A001"
                  error={errors.assetTag?.message}
                  {...register('assetTag')}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-surface-border pb-2">Hardware Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Select
                  label="Asset Type *"
                  error={errors.assetType?.message}
                  {...register('assetType')}
                >
                  <option value="">Select Type...</option>
                  {ASSET_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </Select>
                <Input
                  label="Make / Manufacturer *"
                  placeholder="e.g. Dell"
                  error={errors.make?.message}
                  {...register('make')}
                />
                <Input
                  label="Model *"
                  placeholder="e.g. PowerEdge R750"
                  error={errors.model?.message}
                  {...register('model')}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-surface-border pb-2">Deployment & Lifecycle</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Location *"
                  placeholder="e.g. DC Floor — Rack A1"
                  error={errors.location?.message}
                  {...register('location')}
                />
                <Input
                  label="Purchase Date *"
                  type="date"
                  error={errors.purchaseDate?.message}
                  {...register('purchaseDate')}
                />
                <Input
                  label="Warranty Expiry Date *"
                  type="date"
                  error={errors.warrantyExpiry?.message}
                  {...register('warrantyExpiry')}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-surface-border flex justify-end gap-3">
              <Button variant="secondary" onClick={() => navigate('/assets')} type="button">
                Cancel
              </Button>
              <Button variant="primary" type="submit" loading={isLoading} leftIcon={<Save size={15} />}>
                Register Asset
              </Button>
            </div>
            
          </form>
        </CardBody>
      </Card>
    </div>
  )
}
