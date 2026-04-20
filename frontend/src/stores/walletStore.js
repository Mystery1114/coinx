import { create } from 'zustand'
import { walletAPI } from '../utils/api'

export const useWalletStore = create((set, get) => ({
  // State
  wallets: [],
  transactions: [],
  stats: null,
  depositAddress: null,
  isLoading: false,
  error: null,

  // Actions
  fetchWallets: async () => {
    set({ isLoading: true })
    try {
      const response = await walletAPI.getWallets()
      if (response.success) {
        set({ wallets: response.data, isLoading: false })
      }
    } catch (error) {
      set({ isLoading: false, error: error.message })
    }
  },

  fetchStats: async () => {
    try {
      const response = await walletAPI.getStats()
      if (response.success) {
        set({ stats: response.data })
      }
    } catch (error) {
      console.error('Fetch wallet stats error:', error)
    }
  },

  fetchDepositAddress: async (currency = 'USDT') => {
    try {
      const response = await walletAPI.getDepositAddress(currency)
      if (response.success) {
        set({ depositAddress: response.data })
      }
    } catch (error) {
      console.error('Fetch deposit address error:', error)
    }
  },

  fetchTransactions: async (params = {}) => {
    set({ isLoading: true })
    try {
      const response = await walletAPI.getTransactions(params)
      if (response.success) {
        set({ transactions: response.data, isLoading: false })
      }
    } catch (error) {
      set({ isLoading: false, error: error.message })
    }
  },

  deposit: async (data) => {
    set({ isLoading: true })
    try {
      const response = await walletAPI.deposit(data)
      set({ isLoading: false })
      return response
    } catch (error) {
      set({ isLoading: false, error: error.message })
      throw error
    }
  },

  withdraw: async (data) => {
    set({ isLoading: true })
    try {
      const response = await walletAPI.withdraw(data)
      set({ isLoading: false })
      return response
    } catch (error) {
      set({ isLoading: false, error: error.message })
      throw error
    }
  },

  updateBalance: (currency, amount) => {
    set((state) => ({
      wallets: state.wallets.map(w => 
        w.currency === currency 
          ? { ...w, balance: w.balance + amount }
          : w
      )
    }))
  },

  clearError: () => set({ error: null })
}))
