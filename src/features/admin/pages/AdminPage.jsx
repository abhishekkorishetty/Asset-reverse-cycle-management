import { useState } from 'react'
import { Settings, Shield, Database, Users, Plus, Trash2, Copy, ToggleLeft, ToggleRight, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAdminStore } from '../../../store/adminStore.js'
import { Card, CardHeader, CardBody } from '../../../components/ui/Card.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Modal } from '../../../components/ui/Modal.jsx'
import { Input, Select } from '../../../components/ui/Input.jsx'
import { Badge } from '../../../components/ui/Badge.jsx'
import { PERMISSIONS } from '../../../utils/constants.js'
import { cn } from '../../../utils/cn.js'

const ALL_PERMISSIONS = Object.entries(PERMISSIONS).map(([key, value]) => ({
  key: value,
  label: key.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
  group: value.split(':')[0],
}))

const PERMISSION_GROUPS = [...new Set(ALL_PERMISSIONS.map((p) => p.group))]

function RoleBuilderModal({ onClose, onCreate, isLoading }) {
  const [name, setName] = useState('')
  const [selectedPerms, setSelectedPerms] = useState([])

  const togglePerm = (perm) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    )
  }

  const handleSubmit = () => {
    if (!name) return toast.error('Role name is required')
    if (selectedPerms.length === 0) return toast.error('Select at least one permission')
    onCreate({ name, key: name.toUpperCase().replace(/\s+/g, '_'), permissions: selectedPerms })
  }

  return (
    <Modal isOpen onClose={onClose} title="Role Builder" subtitle="Create a new role with custom permissions" size="lg"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={isLoading} onClick={handleSubmit}>Create Role</Button></>}
    >
      <div className="space-y-5">
        <Input label="Role Name *" placeholder="e.g. Night Shift Supervisor" value={name} onChange={(e) => setName(e.target.value)} required />

        <div>
          <p className="form-label mb-3">Permission Matrix ({selectedPerms.length} selected)</p>
          <div className="space-y-4">
            {PERMISSION_GROUPS.map((group) => (
              <div key={group}>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 capitalize">{group}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {ALL_PERMISSIONS.filter((p) => p.group === group).map((perm) => {
                    const isSelected = selectedPerms.includes(perm.key)
                    return (
                      <div
                        key={perm.key}
                        onClick={() => togglePerm(perm.key)}
                        className={cn(
                          'permission-checkbox border rounded-lg',
                          isSelected
                            ? 'border-brand-500/40 bg-brand-500/10 text-brand-300'
                            : 'border-surface-border text-slate-400 hover:text-slate-200'
                        )}
                      >
                        <div className={cn(
                          'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all',
                          isSelected ? 'bg-brand-500 border-brand-500' : 'border-surface-border'
                        )}>
                          {isSelected && <Check size={10} className="text-white" />}
                        </div>
                        <span className="text-xs font-medium">{perm.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}

function FieldSchemaModal({ onClose, onCreate, isLoading }) {
  const [fieldName, setFieldName] = useState('')
  const [fieldType, setFieldType] = useState('text')
  const [appliesTo, setAppliesTo] = useState('Asset')
  const [isRequired, setIsRequired] = useState(false)
  const [options, setOptions] = useState('')

  const handleSubmit = () => {
    if (!fieldName) return toast.error('Field name is required')
    onCreate({
      fieldName,
      fieldKey: fieldName.toLowerCase().replace(/\s+/g, '_'),
      fieldType,
      appliesTo,
      isRequired,
      options: fieldType === 'dropdown' ? options.split(',').map((o) => o.trim()) : undefined,
    })
  }

  return (
    <Modal isOpen onClose={onClose} title="Add Custom Field" subtitle="Field appears immediately on the form after saving" size="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={isLoading} onClick={handleSubmit}>Add Field</Button></>}
    >
      <div className="space-y-4">
        <Input label="Field Name *" placeholder="e.g. Rack Position" value={fieldName} onChange={(e) => setFieldName(e.target.value)} required />
        <div className="grid grid-cols-2 gap-4">
          <Select label="Field Type" value={fieldType} onChange={(e) => setFieldType(e.target.value)}>
            <option value="text">Text Input</option>
            <option value="dropdown">Dropdown</option>
            <option value="number">Number</option>
            <option value="date">Date</option>
          </Select>
          <Select label="Applies To" value={appliesTo} onChange={(e) => setAppliesTo(e.target.value)}>
            <option value="Asset">Asset Form</option>
            <option value="Ticket">Ticket Form</option>
          </Select>
        </div>
        {fieldType === 'dropdown' && (
          <Input label="Options (comma-separated)" placeholder="Option 1, Option 2, Option 3" value={options} onChange={(e) => setOptions(e.target.value)} hint="Enter dropdown options separated by commas" />
        )}
        <div className="flex items-center gap-2">
          <input type="checkbox" id="req" checked={isRequired} onChange={(e) => setIsRequired(e.target.checked)} className="w-4 h-4 rounded border-surface-border bg-surface-elevated text-brand-500" />
          <label htmlFor="req" className="text-sm text-slate-300">Required field</label>
        </div>
      </div>
    </Modal>
  )
}

export function AdminPage() {
  const roles = useAdminStore((s) => s.roles)
  const users = useAdminStore((s) => s.users)
  const fieldSchemas = useAdminStore((s) => s.fieldSchemas)
  const createRole = useAdminStore((s) => s.createRole)
  const toggleRoleStatus = useAdminStore((s) => s.toggleRoleStatus)
  const cloneRole = useAdminStore((s) => s.cloneRole)
  const addFieldSchema = useAdminStore((s) => s.addFieldSchema)
  const removeFieldSchema = useAdminStore((s) => s.removeFieldSchema)
  const isLoading = useAdminStore((s) => s.isLoading)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [showFieldModal, setShowFieldModal] = useState(false)
  const [activeTab, setActiveTab] = useState('roles')

  const TABS = [
    { id: 'roles', label: 'Role Builder', icon: Shield },
    { id: 'fields', label: 'Field Schema Manager', icon: Database },
    { id: 'users', label: 'User Management', icon: Users },
  ]

  const handleCreateRole = async (data) => {
    await createRole(data)
    toast.success(`Role "${data.name}" created!`)
    setShowRoleModal(false)
  }

  const handleAddField = async (data) => {
    await addFieldSchema(data)
    toast.success(`Field "${data.fieldName}" added! It will appear on the form immediately.`)
    setShowFieldModal(false)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Settings size={20} className="text-slate-400" />
        <div>
          <h2 className="text-xl font-bold text-white">Administration</h2>
          <p className="text-sm text-slate-400">Module G — Dynamic role, permission & schema management</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-elevated border border-surface-border rounded-xl p-1 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === id ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* ===== ROLES TAB ===== */}
      {activeTab === 'roles' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-200">Roles ({roles.length})</p>
            <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => setShowRoleModal(true)}>Create Role</Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {roles.map((role) => (
              <Card key={role.id} className={cn('p-5', !role.isActive && 'opacity-60')}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-100">{role.name}</p>
                      {role.isSystem && <Badge color="blue">System</Badge>}
                      {!role.isActive && <Badge color="slate">Inactive</Badge>}
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{role.key}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!role.isSystem && (
                      <button onClick={() => { cloneRole(role.id); toast.success('Role cloned!') }} className="btn-ghost p-1" title="Clone">
                        <Copy size={13} />
                      </button>
                    )}
                    <button
                      onClick={() => { toggleRoleStatus(role.id); toast.success(role.isActive ? 'Role deactivated' : 'Role activated') }}
                      className={cn('btn-ghost p-1', role.isActive ? 'text-emerald-400' : 'text-slate-600')}
                      title="Toggle active"
                    >
                      {role.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                  <span>{role.userCount} user{role.userCount !== 1 ? 's' : ''}</span>
                  <span>{role.permissions.length} permissions</span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {role.permissions.slice(0, 4).map((p) => (
                    <span key={p} className="px-2 py-0.5 rounded-md bg-surface-elevated text-[10px] text-slate-400 font-mono">{p}</span>
                  ))}
                  {role.permissions.length > 4 && (
                    <span className="px-2 py-0.5 rounded-md bg-surface-elevated text-[10px] text-slate-500">+{role.permissions.length - 4} more</span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ===== FIELDS TAB ===== */}
      {activeTab === 'fields' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-200">Custom Fields ({fieldSchemas.length})</p>
            <Button size="sm" leftIcon={<Plus size={13} />} onClick={() => setShowFieldModal(true)}>Add Field</Button>
          </div>

          <div className="p-3 rounded-xl bg-brand-500/5 border border-brand-500/20 text-xs text-brand-400">
            ✨ Fields added here appear immediately on the corresponding form — no coding required.
          </div>

          <Card>
            <div className="divide-y divide-surface-border">
              {fieldSchemas.length === 0 && (
                <p className="text-center py-8 text-sm text-slate-500">No custom fields yet.</p>
              )}
              {fieldSchemas.map((field) => (
                <div key={field.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-200">{field.fieldName}</p>
                      <Badge color="slate">{field.fieldType}</Badge>
                      <Badge color="blue">{field.appliesTo}</Badge>
                      {field.isRequired && <Badge color="amber">Required</Badge>}
                    </div>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">{field.fieldKey}</p>
                  </div>
                  <button
                    onClick={() => { removeFieldSchema(field.id); toast.success('Field removed') }}
                    className="text-slate-600 hover:text-red-400 transition-colors p-1 rounded"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ===== USERS TAB ===== */}
      {activeTab === 'users' && (
        <Card>
          <CardHeader><p className="text-sm font-bold text-slate-200">User Management ({users.length})</p></CardHeader>
          <div className="divide-y divide-surface-border">
            {users.map((user) => (
              <div key={user.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {user.avatar}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-200">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email} · {user.department}</p>
                </div>
                <Badge color="blue">{user.role}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showRoleModal && <RoleBuilderModal onClose={() => setShowRoleModal(false)} onCreate={handleCreateRole} isLoading={isLoading} />}
      {showFieldModal && <FieldSchemaModal onClose={() => setShowFieldModal(false)} onCreate={handleAddField} isLoading={isLoading} />}
    </div>
  )
}
