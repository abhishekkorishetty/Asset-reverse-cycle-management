import { useAuthStore } from '../store/authStore.js'

/**
 * usePermissions — check role-based access
 * @returns {{ can: (permission: string) => boolean, role: string }}
 */
export function usePermissions() {
  const user = useAuthStore((s) => s.user)
  const hasPermission = useAuthStore((s) => s.hasPermission)

  return {
    can: (permission) => hasPermission(permission),
    role: user?.role,
    user,
    isRole: (r) => user?.role === r,
  }
}
