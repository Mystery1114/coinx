import { create } from 'zustand'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin

export const useSocketStore = create((set, get) => ({
  // State
  socket: null,
  isConnected: false,
  priceUpdates: {},
  subscribedSymbols: new Set(),

  // Actions
  connect: () => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    })

    socket.on('connect', () => {
      console.log('Socket connected')
      set({ isConnected: true, socket })
      
      // Resubscribe to previously subscribed symbols
      const { subscribedSymbols } = get()
      if (subscribedSymbols.size > 0) {
        socket.emit('subscribe', Array.from(subscribedSymbols))
      }
    })

    socket.on('disconnect', () => {
      console.log('Socket disconnected')
      set({ isConnected: false })
    })

    socket.on('price_updates', (updates) => {
      const priceMap = {}
      updates.forEach(update => {
        priceMap[update.symbol] = update
      })
      set({ priceUpdates: priceMap })
    })

    socket.on('price_update', (update) => {
      set((state) => ({
        priceUpdates: {
          ...state.priceUpdates,
          [update.symbol]: update
        }
      }))
    })

    set({ socket })
  },

  disconnect: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({ socket: null, isConnected: false })
    }
  },

  subscribe: (symbols) => {
    const { socket, subscribedSymbols } = get()
    
    symbols.forEach(symbol => subscribedSymbols.add(symbol))
    
    if (socket && socket.connected) {
      socket.emit('subscribe', symbols)
    }
    
    set({ subscribedSymbols })
  },

  unsubscribe: (symbols) => {
    const { socket, subscribedSymbols } = get()
    
    symbols.forEach(symbol => subscribedSymbols.delete(symbol))
    
    if (socket && socket.connected) {
      socket.emit('unsubscribe', symbols)
    }
    
    set({ subscribedSymbols })
  },

  joinSymbolRoom: (symbol) => {
    const { socket } = get()
    if (socket && socket.connected) {
      socket.emit('join_symbol', symbol.replace('/', '_'))
    }
  },

  leaveSymbolRoom: (symbol) => {
    const { socket } = get()
    if (socket && socket.connected) {
      socket.emit('leave_symbol', symbol.replace('/', '_'))
    }
  }
}))
