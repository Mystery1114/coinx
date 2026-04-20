import { create } from 'zustand'
import { marketAPI } from '../utils/api'

export const useMarketStore = create((set, get) => ({
  // State
  tickers: [],
  popularPairs: [],
  topMovers: { gainers: [], losers: [] },
  currentTicker: null,
  orderBook: null,
  recentTrades: [],
  klines: [],
  isLoading: false,
  error: null,

  // Actions
  fetchAllTickers: async () => {
    try {
      const response = await marketAPI.getAllTickers()
      if (response.success) {
        set({ tickers: response.data })
      }
    } catch (error) {
      console.error('Fetch tickers error:', error)
    }
  },

  fetchPopularPairs: async () => {
    try {
      const response = await marketAPI.getPopularPairs()
      if (response.success) {
        set({ popularPairs: response.data })
      }
    } catch (error) {
      console.error('Fetch popular pairs error:', error)
    }
  },

  fetchTopMovers: async () => {
    try {
      const response = await marketAPI.getTopMovers()
      if (response.success) {
        set({ topMovers: response.data })
      }
    } catch (error) {
      console.error('Fetch top movers error:', error)
    }
  },

  fetchTicker: async (symbol) => {
    try {
      const response = await marketAPI.getTicker(symbol)
      if (response.success) {
        set({ currentTicker: response.data })
      }
    } catch (error) {
      console.error('Fetch ticker error:', error)
    }
  },

  fetchOrderBook: async (symbol, limit = 20) => {
    try {
      const response = await marketAPI.getOrderBook(symbol, limit)
      if (response.success) {
        set({ orderBook: response.data })
      }
    } catch (error) {
      console.error('Fetch order book error:', error)
    }
  },

  fetchRecentTrades: async (symbol, limit = 20) => {
    try {
      const response = await marketAPI.getRecentTrades(symbol, limit)
      if (response.success) {
        set({ recentTrades: response.data })
      }
    } catch (error) {
      console.error('Fetch recent trades error:', error)
    }
  },

  fetchKlines: async (symbol, interval = '1h', limit = 100) => {
    try {
      const response = await marketAPI.getKlines(symbol, interval, limit)
      if (response.success) {
        set({ klines: response.data })
      }
    } catch (error) {
      console.error('Fetch klines error:', error)
    }
  },

  updateTickerPrice: (symbol, price, priceChangePercent) => {
    set((state) => ({
      tickers: state.tickers.map(t => 
        t.symbol === symbol 
          ? { ...t, lastPrice: price, priceChangePercent }
          : t
      ),
      currentTicker: state.currentTicker?.symbol === symbol 
        ? { ...state.currentTicker, lastPrice: price, priceChangePercent }
        : state.currentTicker
    }))
  },

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error })
}))
