import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar.jsx'
import { TopBar } from './TopBar.jsx'
import { Toaster } from 'react-hot-toast'

const PAGE_TITLES = {
  '/':                  { title: 'Dashboard',         subtitle: 'Your operational overview' },
  '/tickets':           { title: 'Ticket Management', subtitle: 'All defect tickets' },
  '/tickets/create':    { title: 'Create Ticket',     subtitle: 'Log a new asset defect' },
  '/assets':            { title: 'Asset Registry',    subtitle: 'Manage hardware inventory' },
  '/assets/register':   { title: 'Register Asset',    subtitle: 'Add a new asset to the system' },
  '/repair/internal':   { title: 'Internal Repair',   subtitle: 'Module C — In-house repair tracking' },
  '/repair/vendor':     { title: 'Vendor Workflow',   subtitle: 'Module D — Vendor dispatch & tracking' },
  '/superstore':        { title: 'Superstore',        subtitle: 'Module E — Zero downtime management' },
  '/procurement':       { title: 'Procurement',       subtitle: 'Module F — PR/PO lifecycle' },
  '/reports':           { title: 'Reports & Analytics',subtitle: 'Management reporting dashboard' },
  '/audit':             { title: 'Audit Trail',        subtitle: 'Module H — Immutable activity logs' },
  '/admin':             { title: 'Administration',    subtitle: 'Module G — Role & permission management' },
  '/admin/roles':       { title: 'Role Builder',       subtitle: 'Create and manage roles' },
  '/admin/fields':      { title: 'Field Schema Manager', subtitle: 'Add custom fields to forms' },
}

export function AppLayout() {
  const location = useLocation()
  const meta = PAGE_TITLES[location.pathname] || { title: 'ARMS', subtitle: '' }

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <div className="ml-64 min-h-screen flex flex-col">
        <TopBar title={meta.title} subtitle={meta.subtitle} />
        <main className="flex-1 pt-16 p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid #334155',
            borderRadius: '12px',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#1e293b' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#1e293b' } },
        }}
      />
    </div>
  )
}
