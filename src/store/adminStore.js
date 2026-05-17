import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_ROLES, MOCK_USERS, MOCK_FIELD_SCHEMAS } from '../mocks/data/index.js'

export const useAdminStore = create(
  persist(
    (set, get) => ({
  roles: MOCK_ROLES,
  users: MOCK_USERS,
  fieldSchemas: MOCK_FIELD_SCHEMAS,
  isLoading: false,

  // ---- Role Builder ----
  createRole: async (roleData) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 500))
    const newRole = {
      id: `role-${Date.now()}`,
      ...roleData,
      isSystem: false,
      isActive: true,
      userCount: 0,
    }
    set((s) => ({ roles: [...s.roles, newRole], isLoading: false }))
    return { success: true }
  },

  updateRole: async (roleId, updates) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 500))
    set((s) => ({
      roles: s.roles.map((r) => (r.id === roleId ? { ...r, ...updates } : r)),
      isLoading: false,
    }))
  },

  toggleRoleStatus: (roleId) =>
    set((s) => ({
      roles: s.roles.map((r) => (r.id === roleId ? { ...r, isActive: !r.isActive } : r)),
    })),

  cloneRole: (roleId) => {
    const original = get().roles.find((r) => r.id === roleId)
    if (!original) return
    const cloned = {
      ...original,
      id: `role-${Date.now()}`,
      name: `${original.name} (Copy)`,
      key: `${original.key}_COPY`,
      isSystem: false,
      userCount: 0,
    }
    set((s) => ({ roles: [...s.roles, cloned] }))
  },

  // ---- Field Schema Manager ----
  addFieldSchema: async (fieldData) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 400))
    const newField = {
      id: `fs-${Date.now()}`,
      ...fieldData,
      createdAt: new Date().toISOString(),
    }
    set((s) => ({ fieldSchemas: [...s.fieldSchemas, newField], isLoading: false }))
    return { success: true }
  },

  removeFieldSchema: (fieldId) =>
    set((s) => ({ fieldSchemas: s.fieldSchemas.filter((f) => f.id !== fieldId) })),

  // ---- User Management ----
  updateUserRole: (userId, newRole) =>
    set((s) => ({
      users: s.users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)),
    })),
    }),
    {
      name: 'arms-admin',
      partialize: (state) => ({ roles: state.roles, fieldSchemas: state.fieldSchemas, users: state.users }),
    }
  )
)
