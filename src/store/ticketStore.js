import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_TICKETS } from '../mocks/data/index.js'
import { MOCK_AUDIT_LOGS } from '../mocks/data/index.js'
import { isSLABreach } from '../utils/formatDate.js'

let ticketIdCounter = 7

export const useTicketStore = create(
  persist(
    (set, get) => ({
  tickets: MOCK_TICKETS.map((t) => ({
    ...t,
    isSLABreach: isSLABreach(t.createdAt, t.status),
  })),
  isLoading: false,
  selectedTicket: null,
  filters: {
    status: '',
    priority: '',
    search: '',
    assignedToMe: false,
  },

  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),

  selectTicket: (ticketId) => {
    const ticket = get().tickets.find((t) => t.id === ticketId)
    set({ selectedTicket: ticket || null })
  },

  clearSelectedTicket: () => set({ selectedTicket: null }),

  /**
   * Create a new defect ticket
   */
  createTicket: async (formData, currentUser) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 600))

    const now = new Date().toISOString()
    const newId = `TKT-2024-00${ticketIdCounter++}`

    const auditEntry = {
      id: `al-${Date.now()}`,
      action: 'CREATE',
      entity: 'Ticket',
      entityId: newId,
      user: currentUser.name,
      role: currentUser.role,
      timestamp: now,
      ip: '10.0.1.XX',
      details: `Ticket created for asset ${formData.assetSerial}`,
    }

    const newTicket = {
      id: newId,
      ...formData,
      createdBy: currentUser.id,
      createdByName: currentUser.name,
      status: 'AWAITING_VALIDATION',
      priority: formData.priority || 'MEDIUM',
      createdAt: now,
      updatedAt: now,
      isSLABreach: false,
      attachments: [],
      timeline: [
        {
          id: `tl-${Date.now()}`,
          action: 'Ticket Created',
          user: currentUser.name,
          role: 'DC Ops',
          timestamp: now,
          notes: 'Asset scanned and ticket raised via ARMS',
        },
      ],
    }

    set((state) => ({
      tickets: [newTicket, ...state.tickets],
      isLoading: false,
    }))

    // Append audit log
    useTicketStore.setState(() => ({})) // trigger re-render

    return { success: true, ticketId: newId }
  },

  /**
   * IT Validation — YES/NO decision
   */
  validateTicket: async (ticketId, decision, details, currentUser) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 500))

    const now = new Date().toISOString()
    const isYes = decision === 'YES'

    set((state) => ({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t
        const newStatus = isYes ? 'IT_VALIDATED_YES' : 'IT_REJECTED'
        return {
          ...t,
          status: newStatus,
          validatedBy: currentUser.id,
          validatedByName: currentUser.name,
          validatedAt: now,
          validationDecision: decision,
          rejectionReason: !isYes ? details.reason : undefined,
          repairPath: isYes ? details.repairPath : undefined,
          estimatedCost: details.estimatedCost,
          costApprovalCode: details.costApprovalCode,
          updatedAt: now,
          timeline: [
            ...t.timeline,
            {
              id: `tl-${Date.now()}`,
              action: isYes
                ? `IT Validation — YES${details.repairPath === 'SUPERSTORE' ? ' (Transfer to Superstore)' : ''}`
                : 'IT Validation — Rejected',
              user: currentUser.name,
              role: 'IT Validator',
              timestamp: now,
              notes: isYes
                ? `Repair path: ${details.repairPath}. ${details.costApprovalCode ? 'Cost code: ' + details.costApprovalCode : ''}`
                : `Rejection reason: ${details.reason}`,
            },
          ],
        }
      }),
      isLoading: false,
    }))
  },

  /**
   * Update ticket status (generic workflow transition)
   */
  updateTicketStatus: async (ticketId, newStatus, notes, currentUser, extraData = {}) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 500))

    const now = new Date().toISOString()

    set((state) => ({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t
        return {
          ...t,
          status: newStatus,
          ...extraData,
          updatedAt: now,
          timeline: [
            ...t.timeline,
            {
              id: `tl-${Date.now()}`,
              action: newStatus.replace(/_/g, ' '),
              user: currentUser.name,
              role: currentUser.role,
              timestamp: now,
              notes,
            },
          ],
        }
      }),
      isLoading: false,
    }))
  },

  /**
   * Get filtered tickets based on current filters
   */
  getFilteredTickets: () => {
    const { tickets, filters } = get()
    return tickets.filter((t) => {
      if (filters.status && t.status !== filters.status) return false
      if (filters.priority && t.priority !== filters.priority) return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (
          !t.id.toLowerCase().includes(q) &&
          !t.title.toLowerCase().includes(q) &&
          !t.assetSerial?.toLowerCase().includes(q)
        )
          return false
      }
      return true
    })
  },

  getSLABreachTickets: () => get().tickets.filter((t) => t.isSLABreach),

  getZeroDowntimeTickets: () =>
    get().tickets.filter((t) => t.status === 'ZERO_DOWNTIME_TRIGGERED' || t.zeroDowntimeTriggered),
    }),
    {
      name: 'arms-tickets',
      partialize: (state) => ({ tickets: state.tickets }),
    }
  )
)
