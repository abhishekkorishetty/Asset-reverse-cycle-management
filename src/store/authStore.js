import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_USERS } from '../mocks/data/index.js'
import { ROLE_PERMISSIONS } from '../utils/constants.js'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      /**
       * Demo login — finds user by role selection
       * @param {string} email
       * @param {string} password
       */
      login: async (email, password) => {
        set({ isLoading: true, error: null })
        await new Promise((r) => setTimeout(r, 800)) // Simulate network

        const found = MOCK_USERS.find((u) => u.email === email)
        if (found && password === 'demo123') {
          const permissions = ROLE_PERMISSIONS[found.role] || []
          set({
            user: { ...found, permissions },
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
          return { success: true }
        } else {
          set({ isLoading: false, error: 'Invalid credentials. Use demo123 as password.' })
          return { success: false }
        }
      },

      /**
       * Switch demo user (for demo flow)
       * @param {string} userId
       */
      switchUser: (userId) => {
        const found = MOCK_USERS.find((u) => u.id === userId)
        if (found) {
          const permissions = ROLE_PERMISSIONS[found.role] || []
          set({ user: { ...found, permissions }, isAuthenticated: true })
        }
      },

      logout: () => set({ user: null, isAuthenticated: false, error: null }),

      /**
       * Check if current user has a permission
       * @param {string} permission
       * @returns {boolean}
       */
      hasPermission: (permission) => {
        const { user } = get()
        if (!user) return false
        return user.permissions?.includes(permission) ?? false
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'arms-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)
