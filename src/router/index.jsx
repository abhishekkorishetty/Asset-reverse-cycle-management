import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout.jsx'
import { PrivateRoute, RoleGuard } from './PrivateRoute.jsx'
import { PERMISSIONS } from '../utils/constants.js'
import { LoginPage } from '../features/auth/pages/LoginPage.jsx'
import { DashboardPage } from '../features/dashboard/pages/DashboardPage.jsx'
import { TicketListPage } from '../features/tickets/pages/TicketListPage.jsx'
import { CreateTicketPage } from '../features/tickets/pages/CreateTicketPage.jsx'
import { TicketDetailPage } from '../features/tickets/pages/TicketDetailPage.jsx'
import { AssetListPage } from '../features/assets/pages/AssetListPage.jsx'
import { RegisterAssetPage } from '../features/assets/pages/RegisterAssetPage.jsx'
import { AssetDetailPage } from '../features/assets/pages/AssetDetailPage.jsx'
import { InternalRepairPage } from '../features/repair/pages/InternalRepairPage.jsx'
import { VendorWorkflowPage } from '../features/vendor/pages/VendorWorkflowPage.jsx'
import { SuperstorePage } from '../features/superstore/pages/SuperstorePage.jsx'
import { ProcurementPage } from '../features/procurement/pages/ProcurementPage.jsx'
import { ReportsPage } from '../features/reports/pages/ReportsPage.jsx'
import { AuditPage } from '../features/audit/pages/AuditPage.jsx'
import { AdminPage } from '../features/admin/pages/AdminPage.jsx'

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/',                    element: <DashboardPage /> },
          { path: '/tickets',             element: <RoleGuard requiredPermission={[PERMISSIONS.TICKET_VIEW_OWN, PERMISSIONS.TICKET_VIEW_ALL]}><TicketListPage /></RoleGuard> },
          { path: '/tickets/create',      element: <RoleGuard requiredPermission={PERMISSIONS.TICKET_CREATE}><CreateTicketPage /></RoleGuard> },
          { path: '/tickets/:id',         element: <RoleGuard requiredPermission={[PERMISSIONS.TICKET_VIEW_OWN, PERMISSIONS.TICKET_VIEW_ALL]}><TicketDetailPage /></RoleGuard> },
          { path: '/assets',              element: <RoleGuard requiredPermission={PERMISSIONS.ASSET_VIEW}><AssetListPage /></RoleGuard> },
          { path: '/assets/register',     element: <RoleGuard requiredPermission={PERMISSIONS.ASSET_REGISTER}><RegisterAssetPage /></RoleGuard> },
          { path: '/assets/:id',          element: <RoleGuard requiredPermission={PERMISSIONS.ASSET_VIEW}><AssetDetailPage /></RoleGuard> },
          { path: '/repair/internal',     element: <RoleGuard requiredPermission={PERMISSIONS.INTERNAL_REPAIR_MANAGE}><InternalRepairPage /></RoleGuard> },
          { path: '/repair/vendor',       element: <RoleGuard requiredPermission={[PERMISSIONS.VENDOR_DISPATCH, PERMISSIONS.VENDOR_RESPONSE]}><VendorWorkflowPage /></RoleGuard> },
          { path: '/superstore',          element: <RoleGuard requiredPermission={PERMISSIONS.SUPERSTORE_MANAGE}><SuperstorePage /></RoleGuard> },
          { path: '/procurement',         element: <RoleGuard requiredPermission={PERMISSIONS.PROCUREMENT_MANAGE}><ProcurementPage /></RoleGuard> },
          { path: '/reports',             element: <RoleGuard requiredPermission={PERMISSIONS.REPORT_VIEW}><ReportsPage /></RoleGuard> },
          { path: '/audit',               element: <RoleGuard requiredPermission={PERMISSIONS.AUDIT_VIEW}><AuditPage /></RoleGuard> },
          { path: '/admin',               element: <RoleGuard requiredPermission={[PERMISSIONS.ADMIN_USER_MANAGE, PERMISSIONS.ADMIN_ROLE_BUILDER, PERMISSIONS.ADMIN_FIELD_SCHEMA]}><AdminPage /></RoleGuard> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <LoginPage />,
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
