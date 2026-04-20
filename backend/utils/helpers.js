const crypto = require('crypto');

// Generate unique transaction ID
const generateTransactionId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TXN${timestamp}${random}`;
};

// Generate unique order ID
const generateOrderId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD${timestamp}${random}`;
};

// Generate unique trade ID
const generateTradeId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TRD${timestamp}${random}`;
};

// Generate referral code
const generateReferralCode = () => {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};

// Format currency
const formatCurrency = (amount, decimals = 8) => {
  return parseFloat(amount).toFixed(decimals);
};

// Format percentage
const formatPercentage = (value, decimals = 2) => {
  return parseFloat(value).toFixed(decimals);
};

// Calculate PnL for a trade
const calculatePnL = (entryPrice, exitPrice, amount, side, leverage = 1) => {
  const priceDiff = side === 'buy' 
    ? exitPrice - entryPrice 
    : entryPrice - exitPrice;
  
  const pnl = priceDiff * amount * leverage;
  return pnl;
};

// Sanitize user input
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Retry function
const retry = async (fn, retries = 3, delayMs = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      await delay(delayMs);
    }
  }
};

// Generate QR code data URL (placeholder - in production use a library)
const generateQRCode = (data) => {
  // In production, use qrcode library
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(data)}`;
};

// Parse trading pair
const parseTradingPair = (symbol) => {
  const parts = symbol.split('/');
  if (parts.length === 2) {
    return { base: parts[0], quote: parts[1] };
  }
  // Handle format like BTCUSDT
  if (symbol.endsWith('USDT')) {
    return { base: symbol.replace('USDT', ''), quote: 'USDT' };
  }
  if (symbol.endsWith('BTC')) {
    return { base: symbol.replace('BTC', ''), quote: 'BTC' };
  }
  if (symbol.endsWith('ETH')) {
    return { base: symbol.replace('ETH', ''), quote: 'ETH' };
  }
  return { base: symbol, quote: 'USDT' };
};

// Convert Binance symbol to display format
const formatBinanceSymbol = (symbol) => {
  // BTCUSDT -> BTC/USDT
  if (symbol.endsWith('USDT')) {
    return `${symbol.replace('USDT', '')}/USDT`;
  }
  if (symbol.endsWith('BUSD')) {
    return `${symbol.replace('BUSD', '')}/BUSD`;
  }
  return symbol;
};

module.exports = {
  generateTransactionId,
  generateOrderId,
  generateTradeId,
  generateReferralCode,
  formatCurrency,
  formatPercentage,
  calculatePnL,
  sanitizeInput,
  isValidEmail,
  delay,
  retry,
  generateQRCode,
  parseTradingPair,
  formatBinanceSymbol
};
