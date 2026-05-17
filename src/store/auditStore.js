import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_AUDIT_LOGS } from '../mocks/data/index.js'

export const useAuditStore = create(
  persist(
    (set, get) => ({
  logs: MOCK_AUDIT_LOGS,
  filters: { action: '', entity: '', search: '', userId: '' },

  setFilters: (f) => set((s) => ({ filters: { ...s.filters, ...f } })),

  addLog: (logEntry) =>
    set((s) => ({ logs: [{ id: `al-${Date.now()}`, ...logEntry }, ...s.logs] })),

  getFilteredLogs: () => {
    const { logs, filters } = get()
    return logs.filter((l) => {
      if (filters.action && l.action !== filters.action) return false
      if (filters.entity && l.entity !== filters.entity) return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (!l.user.toLowerCase().includes(q) && !l.details.toLowerCase().includes(q) && !l.entityId.toLowerCase().includes(q))
          return false
      }
      return true
    })
  },

  getAssetForensicTimeline: (assetId) =>
    get().logs.filter((l) => l.entityId === assetId || l.entity === 'Asset'),
    }),
    {
      name: 'arms-audit',
      partialize: (state) => ({ logs: state.logs }),
    }
  )
)
