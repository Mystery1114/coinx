import { create } from 'zustand'
import { tradingAPI } from '../utils/api'

export const useTradingStore = create((set, get) => ({
  // State
  orders: [],
  trades: [],
  positions: [],
  stats: null,
  isLoading: false,
  error: null,

  // Actions
  fetchOrders: async (params = {}) => {
    set({ isLoading: true })
    try {
      const response = await tradingAPI.getOrders(params)
      if (response.success) {
        set({ orders: response.data, isLoading: false })
      }
    } catch (error) {
      set({ isLoading: false, error: error.message })
    }
  },

  fetchTrades: async (params = {}) => {
    set({ isLoading: true })
    try {
      const response = await tradingAPI.getTrades(params)
      if (response.success) {
        set({ trades: response.data, isLoading: false })
      }
    } catch (error) {
      set({ isLoading: false, error: error.message })
    }
  },

  fetchPositions: async () => {
    try {
      const response = await tradingAPI.getPositions()
      if (response.success) {
        set({ positions: response.data })
      }
    } catch (error) {
      console.error('Fetch positions error:', error)
    }
  },

  fetchStats: async () => {
    try {
      const response = await tradingAPI.getStats()
      if (response.success) {
        set({ stats: response.data })
      }
    } catch (error) {
      console.error('Fetch trading stats error:', error)
    }
  },

  createOrder: async (data) => {
    set({ isLoading: true })
    try {
      const response = await tradingAPI.createOrder(data)
      set({ isLoading: false })
      
      // Refresh orders after creating
      get().fetchOrders()
      
      return response
    } catch (error) {
      set({ isLoading: false, error: error.message })
      throw error
    }
  },

  cancelOrder: async (orderId) => {
    try {
      const response = await tradingAPI.cancelOrder(orderId)
      if (response.success) {
        // Refresh orders after cancelling
        get().fetchOrders()
      }
      return response
    } catch (error) {
      console.error('Cancel order error:', error)
      throw error
    }
  },

  closePosition: async (orderId, closePrice) => {
    try {
      const response = await tradingAPI.closePosition(orderId, { closePrice })
      if (response.success) {
        // Refresh positions after closing
        get().fetchPositions()
      }
      return response
    } catch (error) {
      console.error('Close position error:', error)
      throw error
    }
  },

  clearError: () => set({ error: null })
}))
