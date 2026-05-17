import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_ASSETS } from '../mocks/data/index.js'

export const useAssetStore = create(
  persist(
    (set, get) => ({
  assets: MOCK_ASSETS,
  isLoading: false,
  selectedAsset: null,
  filters: { status: '', type: '', search: '' },

  setFilters: (f) => set((s) => ({ filters: { ...s.filters, ...f } })),

  selectAsset: (assetId) =>
    set({ selectedAsset: get().assets.find((a) => a.id === assetId) || null }),

  getFilteredAssets: () => {
    const { assets, filters } = get()
    return assets.filter((a) => {
      if (filters.status && a.status !== filters.status) return false
      if (filters.type && a.assetType !== filters.type) return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (
          !a.serialNumber.toLowerCase().includes(q) &&
          !a.assetTag.toLowerCase().includes(q) &&
          !a.assetType.toLowerCase().includes(q)
        )
          return false
      }
      return true
    })
  },

  registerAsset: async (formData) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 600))
    const newAsset = {
      id: `ast-${Date.now()}`,
      ...formData,
      status: 'OPERATIONAL',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customFields: {},
    }
    set((s) => ({ assets: [newAsset, ...s.assets], isLoading: false }))
    return { success: true }
  },

  updateAssetStatus: (assetId, newStatus) =>
    set((s) => ({
      assets: s.assets.map((a) =>
        a.id === assetId ? { ...a, status: newStatus, updatedAt: new Date().toISOString() } : a
      ),
    })),
    }),
    {
      name: 'arms-assets',
      partialize: (state) => ({ assets: state.assets }),
    }
  )
)
