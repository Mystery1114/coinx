// Format number with commas
export const formatNumber = (num, decimals = 2) => {
  if (num === null || num === undefined) return '-'
  const n = parseFloat(num)
  if (isNaN(n)) return '-'
  
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}

// Format currency
export const formatCurrency = (amount, currency = 'USDT', decimals = 2) => {
  if (amount === null || amount === undefined) return '-'
  const num = parseFloat(amount)
  if (isNaN(num)) return '-'
  
  return `${formatNumber(num, decimals)} ${currency}`
}

// Format price
export const formatPrice = (price, decimals = 2) => {
  if (price === null || price === undefined) return '-'
  const num = parseFloat(price)
  if (isNaN(num)) return '-'
  
  // Adjust decimals based on price magnitude
  if (num < 0.01) decimals = 6
  else if (num < 1) decimals = 4
  else if (num < 100) decimals = 2
  else decimals = 0
  
  return formatNumber(num, decimals)
}

// Format percentage
export const formatPercentage = (value, showSign = true) => {
  if (value === null || value === undefined) return '-'
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  
  const formatted = Math.abs(num).toFixed(2)
  if (!showSign) return `${formatted}%`
  
  return num >= 0 ? `+${formatted}%` : `-${formatted}%`
}

// Format date
export const formatDate = (date, format = 'short') => {
  if (!date) return '-'
  const d = new Date(date)
  
  if (format === 'short') {
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }
  
  if (format === 'long') {
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  if (format === 'time') {
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  return d.toISOString()
}

// Truncate text
export const truncate = (text, length = 20) => {
  if (!text) return ''
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

// Truncate address
export const truncateAddress = (address, start = 6, end = 4) => {
  if (!address) return ''
  if (address.length <= start + end) return address
  return `${address.substring(0, start)}...${address.substring(address.length - end)}`
}

// Get price change color
export const getPriceChangeColor = (value) => {
  const num = parseFloat(value)
  if (num > 0) return 'price-up'
  if (num < 0) return 'price-down'
  return ''
}

// Get price change background
export const getPriceChangeBg = (value) => {
  const num = parseFloat(value)
  if (num > 0) return { background: '#e6f7e6', color: '#00b578' }
  if (num < 0) return { background: '#fff1f0', color: '#ff4d4f' }
  return { background: '#f5f5f5', color: '#666' }
}

// Format large numbers (K, M, B)
export const formatLargeNumber = (num) => {
  if (num === null || num === undefined) return '-'
  const n = parseFloat(num)
  if (isNaN(n)) return '-'
  
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`
  return n.toFixed(2)
}

// Calculate PnL color
export const getPnLColor = (pnl) => {
  const num = parseFloat(pnl)
  if (num > 0) return '#00b578'
  if (num < 0) return '#ff4d4f'
  return '#666'
}

// Format leverage
export const formatLeverage = (leverage) => {
  return `${leverage}x`
}

// Sleep function
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('Failed to copy:', err)
    return false
  }
}

// Generate QR code URL
export const generateQRCode = (text) => {
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(text)}`
}

// Validate email
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

// Validate password
export const isValidPassword = (password) => {
  return password.length >= 6
}

// Get status badge
export const getStatusBadge = (status) => {
  const statusMap = {
    pending: { class: 'badge-warning', text: 'Pending' },
    processing: { class: 'badge-info', text: 'Processing' },
    completed: { class: 'badge-success', text: 'Completed' },
    failed: { class: 'badge-error', text: 'Failed' },
    cancelled: { class: 'badge-error', text: 'Cancelled' },
    open: { class: 'badge-info', text: 'Open' },
    filled: { class: 'badge-success', text: 'Filled' },
    partially_filled: { class: 'badge-warning', text: 'Partial' },
    approved: { class: 'badge-success', text: 'Approved' },
    rejected: { class: 'badge-error', text: 'Rejected' },
    not_submitted: { class: 'badge-info', text: 'Not Submitted' }
  }
  
  return statusMap[status] || { class: '', text: status }
}
