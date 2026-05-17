// ============================================================
//  ARMS — Application-Wide Constants
// ============================================================

// ------ Ticket Statuses ------
export const TICKET_STATUS = {
  AWAITING_VALIDATION:   'AWAITING_VALIDATION',
  IT_VALIDATED_YES:      'IT_VALIDATED_YES',
  IT_REJECTED:           'IT_REJECTED',
  TRANSFER_TO_SUPERSTORE:'TRANSFER_TO_SUPERSTORE',
  INTERNAL_REPAIR:       'INTERNAL_REPAIR',
  VENDOR_DISPATCH:       'VENDOR_DISPATCH',
  IN_VENDOR_LAB:         'IN_VENDOR_LAB',
  VENDOR_REPAIRED:       'VENDOR_REPAIRED',
  VENDOR_NOT_REPAIRABLE: 'VENDOR_NOT_REPAIRABLE',
  BACK_TO_DC:            'BACK_TO_DC',
  SCRAP:                 'SCRAP',
  REPLACEMENT_INITIATED: 'REPLACEMENT_INITIATED',
  CLOSED_REJECTED:       'CLOSED_REJECTED',
  ZERO_DOWNTIME_TRIGGERED:'ZERO_DOWNTIME_TRIGGERED',
}

// ------ Ticket Status Labels ------
export const TICKET_STATUS_LABELS = {
  [TICKET_STATUS.AWAITING_VALIDATION]:    'Awaiting Validation',
  [TICKET_STATUS.IT_VALIDATED_YES]:       'Validated — Repair Required',
  [TICKET_STATUS.IT_REJECTED]:            'Rejected',
  [TICKET_STATUS.TRANSFER_TO_SUPERSTORE]: 'Transfer to Superstore',
  [TICKET_STATUS.INTERNAL_REPAIR]:        'Internal Repair',
  [TICKET_STATUS.VENDOR_DISPATCH]:        'Vendor Dispatch',
  [TICKET_STATUS.IN_VENDOR_LAB]:          'In Vendor Lab',
  [TICKET_STATUS.VENDOR_REPAIRED]:        'Vendor Repaired',
  [TICKET_STATUS.VENDOR_NOT_REPAIRABLE]:  'Not Repairable',
  [TICKET_STATUS.BACK_TO_DC]:             'Back to DC/Rack',
  [TICKET_STATUS.SCRAP]:                  'Scrapped',
  [TICKET_STATUS.REPLACEMENT_INITIATED]:  'Replacement Initiated',
  [TICKET_STATUS.CLOSED_REJECTED]:        'Closed — Rejected',
  [TICKET_STATUS.ZERO_DOWNTIME_TRIGGERED]:'Zero Downtime Triggered',
}

// ------ Ticket Status Colors (Tailwind) ------
export const TICKET_STATUS_COLORS = {
  [TICKET_STATUS.AWAITING_VALIDATION]:    'bg-amber-500/20 text-amber-400 border-amber-500/30',
  [TICKET_STATUS.IT_VALIDATED_YES]:       'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  [TICKET_STATUS.IT_REJECTED]:            'bg-red-500/20 text-red-400 border-red-500/30',
  [TICKET_STATUS.TRANSFER_TO_SUPERSTORE]: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  [TICKET_STATUS.INTERNAL_REPAIR]:        'bg-violet-500/20 text-violet-400 border-violet-500/30',
  [TICKET_STATUS.VENDOR_DISPATCH]:        'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  [TICKET_STATUS.IN_VENDOR_LAB]:          'bg-sky-500/20 text-sky-400 border-sky-500/30',
  [TICKET_STATUS.VENDOR_REPAIRED]:        'bg-teal-500/20 text-teal-400 border-teal-500/30',
  [TICKET_STATUS.VENDOR_NOT_REPAIRABLE]:  'bg-red-500/20 text-red-400 border-red-500/30',
  [TICKET_STATUS.BACK_TO_DC]:             'bg-green-500/20 text-green-400 border-green-500/30',
  [TICKET_STATUS.SCRAP]:                  'bg-gray-500/20 text-gray-400 border-gray-500/30',
  [TICKET_STATUS.REPLACEMENT_INITIATED]:  'bg-blue-500/20 text-blue-400 border-blue-500/30',
  [TICKET_STATUS.CLOSED_REJECTED]:        'bg-slate-500/20 text-slate-400 border-slate-500/30',
  [TICKET_STATUS.ZERO_DOWNTIME_TRIGGERED]:'bg-orange-500/20 text-orange-300 border-orange-500/30',
}

// ------ User Roles ------
export const ROLES = {
  SUPER_ADMIN:        'SUPER_ADMIN',
  DC_OPS:             'DC_OPS',
  IT_VALIDATOR:       'IT_VALIDATOR',
  INTERNAL_TECHNICIAN:'INTERNAL_TECHNICIAN',
  VENDOR_MANAGER:     'VENDOR_MANAGER',
  SUPERSTORE_MANAGER: 'SUPERSTORE_MANAGER',
  PROCUREMENT_TEAM:   'PROCUREMENT_TEAM',
  AUDITOR:            'AUDITOR',
}

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]:        'Super Admin',
  [ROLES.DC_OPS]:             'DC/XD Operations',
  [ROLES.IT_VALIDATOR]:       'IT Validation Team',
  [ROLES.INTERNAL_TECHNICIAN]:'Internal Technician',
  [ROLES.VENDOR_MANAGER]:     'Vendor Manager',
  [ROLES.SUPERSTORE_MANAGER]: 'Superstore Manager',
  [ROLES.PROCUREMENT_TEAM]:   'Procurement Team',
  [ROLES.AUDITOR]:            'Auditor / Management',
}

// ------ Permissions ------
export const PERMISSIONS = {
  TICKET_CREATE:          'ticket:create',
  TICKET_VALIDATE:        'ticket:validate',
  TICKET_DELETE:          'ticket:delete',
  TICKET_VIEW_ALL:        'ticket:view_all',
  TICKET_VIEW_OWN:        'ticket:view_own',
  ASSET_REGISTER:         'asset:register',
  ASSET_EDIT_SPECS:       'asset:edit_specs',
  ASSET_VIEW:             'asset:view',
  COST_VIEW:              'cost:view',
  COST_OVERRIDE:          'cost:override',
  INTERNAL_REPAIR_MANAGE: 'repair:internal_manage',
  VENDOR_DISPATCH:        'vendor:dispatch',
  VENDOR_RESPONSE:        'vendor:response',
  SUPERSTORE_MANAGE:      'superstore:manage',
  PROCUREMENT_MANAGE:     'procurement:manage',
  AUDIT_VIEW:             'audit:view',
  REPORT_VIEW:            'report:view',
  ADMIN_ROLE_BUILDER:     'admin:role_builder',
  ADMIN_FIELD_SCHEMA:     'admin:field_schema',
  ADMIN_USER_MANAGE:      'admin:user_manage',
  ADMIN_SYSTEM_CONFIG:    'admin:system_config',
}

// ------ Role → Permission Mapping ------
export const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.DC_OPS]: [
    PERMISSIONS.TICKET_CREATE,
    PERMISSIONS.TICKET_VIEW_OWN,
    PERMISSIONS.ASSET_VIEW,
  ],
  [ROLES.IT_VALIDATOR]: [
    PERMISSIONS.TICKET_VALIDATE,
    PERMISSIONS.TICKET_VIEW_ALL,
    PERMISSIONS.ASSET_VIEW,
    PERMISSIONS.COST_VIEW,
    PERMISSIONS.COST_OVERRIDE,
  ],
  [ROLES.INTERNAL_TECHNICIAN]: [
    PERMISSIONS.TICKET_VIEW_ALL,
    PERMISSIONS.INTERNAL_REPAIR_MANAGE,
    PERMISSIONS.ASSET_VIEW,
  ],
  [ROLES.VENDOR_MANAGER]: [
    PERMISSIONS.TICKET_VIEW_ALL,
    PERMISSIONS.VENDOR_DISPATCH,
    PERMISSIONS.VENDOR_RESPONSE,
    PERMISSIONS.ASSET_VIEW,
  ],
  [ROLES.SUPERSTORE_MANAGER]: [
    PERMISSIONS.TICKET_VIEW_ALL,
    PERMISSIONS.SUPERSTORE_MANAGE,
    PERMISSIONS.ASSET_VIEW,
  ],
  [ROLES.PROCUREMENT_TEAM]: [
    PERMISSIONS.TICKET_VIEW_ALL,
    PERMISSIONS.PROCUREMENT_MANAGE,
    PERMISSIONS.COST_VIEW,
    PERMISSIONS.ASSET_VIEW,
  ],
  [ROLES.AUDITOR]: [
    PERMISSIONS.TICKET_VIEW_ALL,
    PERMISSIONS.AUDIT_VIEW,
    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.ASSET_VIEW,
  ],
}

// ------ Asset Types ------
export const ASSET_TYPES = [
  'Server',
  'Network Switch',
  'Router',
  'Storage Array',
  'UPS',
  'Power Strip',
  'Cable',
  'Patch Panel',
  'Rack',
  'Workstation',
  'Laptop',
  'Monitor',
  'Keyboard/Mouse',
  'Other',
]

// ------ Asset Statuses (Inventory) ------
export const ASSET_STATUS = {
  OPERATIONAL:  'OPERATIONAL',
  FAULTY:       'FAULTY',
  IN_REPAIR:    'IN_REPAIR',
  IN_VENDOR_LAB:'IN_VENDOR_LAB',
  ON_SHELF:     'ON_SHELF',
  IN_TRANSIT:   'IN_TRANSIT',
  SCRAPPED:     'SCRAPPED',
}

// ------ Disposition Options ------
export const DISPOSITION = {
  BACK_IN_STOCK: 'BACK_IN_STOCK',
  E_WASTE:       'E_WASTE',
}

// ------ SLA Config ------
export const SLA_VALIDATION_HOURS = 24

// ------ Navigation definition (per module) ------
export const NAV_ITEMS = [
  { id: 'dashboard',    label: 'Dashboard',      path: '/',                  icon: 'LayoutDashboard',  module: 'dashboard'   },
  { id: 'tickets',      label: 'Tickets',         path: '/tickets',           icon: 'Ticket',           module: 'tickets'     },
  { id: 'assets',       label: 'Assets',          path: '/assets',            icon: 'Server',           module: 'assets'      },
  { id: 'repair',       label: 'Internal Repair',  path: '/repair/internal',  icon: 'Wrench',           module: 'repair'      },
  { id: 'vendor',       label: 'Vendor Workflow',  path: '/repair/vendor',    icon: 'Truck',            module: 'vendor'      },
  { id: 'superstore',   label: 'Superstore',       path: '/superstore',       icon: 'Building2',        module: 'superstore'  },
  { id: 'procurement',  label: 'Procurement',      path: '/procurement',      icon: 'ShoppingCart',     module: 'procurement' },
  { id: 'reports',      label: 'Reports',          path: '/reports',          icon: 'BarChart3',        module: 'reports'     },
  { id: 'audit',        label: 'Audit Trail',      path: '/audit',            icon: 'Shield',           module: 'audit'       },
  { id: 'admin',        label: 'Administration',   path: '/admin',            icon: 'Settings',         module: 'admin'       },
]
