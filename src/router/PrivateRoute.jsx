import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'
import { usePermissions } from '../hooks/usePermissions.js'

/**
 * PrivateRoute — redirects to /login if not authenticated
 */
export function PrivateRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

/**
 * RoleGuard — protects routes based on required permissions
 */
export function RoleGuard({ requiredPermission, children }) {
  const { can } = usePermissions()
  
  if (!requiredPermission) return children || <Outlet />

  const hasAccess = Array.isArray(requiredPermission)
    ? requiredPermission.some((p) => can(p))
    : can(requiredPermission)

  if (!hasAccess) {
    return <Navigate to="/" replace />
  }

  return children || <Outlet />
}
