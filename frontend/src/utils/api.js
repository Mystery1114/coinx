import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    
    const message = error.response?.data?.message || 'Something went wrong'
    return Promise.reject(new Error(message))
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email })
}

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadAvatar: (formData) => api.post('/users/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getReferrals: () => api.get('/users/referrals'),
  getStats: () => api.get('/users/stats')
}

// KYC API
export const kycAPI = {
  submit: (formData) => api.post('/kyc/submit', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getStatus: () => api.get('/kyc/status')
}

// Wallet API
export const walletAPI = {
  getWallets: () => api.get('/wallet'),
  getStats: () => api.get('/wallet/stats'),
  getDepositAddress: (currency) => api.get('/wallet/deposit-address', { params: { currency } }),
  deposit: (data) => api.post('/wallet/deposit', data),
  withdraw: (data) => api.post('/wallet/withdraw', data),
  getTransactions: (params) => api.get('/wallet/transactions', { params }),
  getTransactionDetails: (id) => api.get(`/wallet/transactions/${id}`)
}

// Trading API
export const tradingAPI = {
  createOrder: (data) => api.post('/trading/orders', data),
  cancelOrder: (orderId) => api.delete(`/trading/orders/${orderId}`),
  getOrders: (params) => api.get('/trading/orders', { params }),
  getTrades: (params) => api.get('/trading/trades', { params }),
  getPositions: () => api.get('/trading/positions'),
  closePosition: (orderId, data) => api.post(`/trading/positions/${orderId}/close`, data),
  getStats: () => api.get('/trading/stats')
}

// Market API
export const marketAPI = {
  getAllTickers: () => api.get('/market/tickers'),
  getTicker: (symbol) => api.get(`/market/tickers/${symbol}`),
  getCurrentPrice: (symbol) => api.get(`/market/price/${symbol}`),
  getOrderBook: (symbol, limit) => api.get(`/market/orderbook/${symbol}`, { params: { limit } }),
  getRecentTrades: (symbol, limit) => api.get(`/market/trades/${symbol}`, { params: { limit } }),
  getKlines: (symbol, interval, limit) => api.get(`/market/klines/${symbol}`, { params: { interval, limit } }),
  getTopMovers: (limit) => api.get('/market/movers', { params: { limit } }),
  getPopularPairs: () => api.get('/market/popular'),
  getExchangeInfo: () => api.get('/market/exchange-info')
}

// Admin API
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  getUserDetails: (userId) => api.get(`/admin/users/${userId}`),
  updateUserStatus: (userId, data) => api.put(`/admin/users/${userId}/status`, data),
  getAllTransactions: (params) => api.get('/admin/transactions', { params }),
  updateTransactionStatus: (id, data) => api.put(`/admin/transactions/${id}/status`, data),
  getTradingStats: (params) => api.get('/admin/trading-stats', { params }),
  getAllKYC: (params) => api.get('/kyc/all', { params }),
  reviewKYC: (id, data) => api.put(`/kyc/review/${id}`, data),
  getKYCStats: () => api.get('/kyc/stats')
}

export default api
