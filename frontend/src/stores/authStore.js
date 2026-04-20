import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authAPI } from '../utils/api'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials) => {
        set({ isLoading: true, error: null })
        try {
          const response = await authAPI.login(credentials)
          if (response.success) {
            const { user, token } = response.data
            localStorage.setItem('token', token)
            set({ 
              user, 
              token, 
              isAuthenticated: true, 
              isLoading: false 
            })
            return { success: true }
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: error.message 
          })
          return { success: false, error: error.message }
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null })
        try {
          const response = await authAPI.register(data)
          if (response.success) {
            const { user, token } = response.data
            localStorage.setItem('token', token)
            set({ 
              user, 
              token, 
              isAuthenticated: true, 
              isLoading: false 
            })
            return { success: true }
          }
        } catch (error) {
          set({ 
            isLoading: false, 
            error: error.message 
          })
          return { success: false, error: error.message }
        }
      },

      logout: async () => {
        try {
          await authAPI.logout()
        } catch (error) {
          console.error('Logout error:', error)
        }
        localStorage.removeItem('token')
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false 
        })
      },

      checkAuth: async () => {
        const token = localStorage.getItem('token')
        if (!token) {
          set({ isAuthenticated: false })
          return
        }

        try {
          const response = await authAPI.getMe()
          if (response.success) {
            set({ 
              user: response.data.user, 
              isAuthenticated: true 
            })
          }
        } catch (error) {
          localStorage.removeItem('token')
          set({ 
            user: null, 
            token: null, 
            isAuthenticated: false 
          })
        }
      },

      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData }
        }))
      },

      clearError: () => {
        set({ error: null })
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token })
    }
  )
)
