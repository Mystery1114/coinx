const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const { sequelize, testConnection } = require('./config/database');
const { syncModels } = require('./models');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const binanceService = require('./services/binanceService');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const kycRoutes = require('./routes/kyc');
const walletRoutes = require('./routes/wallet');
const tradingRoutes = require('./routes/trading');
const marketRoutes = require('./routes/market');
const adminRoutes = require('./routes/admin');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST']
  }
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  }
});

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  }
});

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', limiter, userRoutes);
app.use('/api/kyc', limiter, kycRoutes);
app.use('/api/wallet', limiter, walletRoutes);
app.use('/api/trading', limiter, tradingRoutes);
app.use('/api/market', limiter, marketRoutes);
app.use('/api/admin', limiter, adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

// Error handling
app.use(notFound);
app.use(errorHandler);

// Socket.io connection handling
const connectedClients = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  connectedClients.set(socket.id, { subscriptions: new Set() });

  // Subscribe to symbol updates
  socket.on('subscribe', (symbols) => {
    const client = connectedClients.get(socket.id);
    if (client) {
      symbols.forEach(symbol => client.subscriptions.add(symbol));
    }
  });

  // Unsubscribe from symbol updates
  socket.on('unsubscribe', (symbols) => {
    const client = connectedClients.get(socket.id);
    if (client) {
      symbols.forEach(symbol => client.subscriptions.delete(symbol));
    }
  });

  // Join room for specific symbol
  socket.on('join_symbol', (symbol) => {
    socket.join(`symbol_${symbol}`);
  });

  // Leave room for specific symbol
  socket.on('leave_symbol', (symbol) => {
    socket.leave(`symbol_${symbol}`);
  });

  // Disconnect handling
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    connectedClients.delete(socket.id);
  });
});

// Broadcast price updates
const broadcastPriceUpdates = async () => {
  try {
    const tickers = await binanceService.getAll24hrTickers();
    
    // Filter USDT pairs
    const usdtPairs = tickers.filter(t => 
      t.symbol.endsWith('USDT') && 
      !t.symbol.includes('UP') && 
      !t.symbol.includes('DOWN')
    );

    // Format and broadcast
    const updates = usdtPairs.map(t => binanceService.formatTicker(t));
    
    io.emit('price_updates', updates);

    // Also emit individual symbol updates
    updates.forEach(update => {
      const symbolKey = update.symbol.replace('/', '_');
      io.to(`symbol_${symbolKey}`).emit('price_update', update);
    });
  } catch (error) {
    console.error('Broadcast price updates error:', error.message);
  }
};

// Start price update interval (every 3 seconds)
setInterval(broadcastPriceUpdates, 3000);

// Database connection and server start
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Test database connection
    await testConnection();
    
    // Sync models (set to true to force recreate tables - use with caution)
    await syncModels(false);

    // Start server
    server.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║     🚀 Crypto Exchange Server Running on port ${PORT} 🚀     ║
║                                                            ║
║     Environment: ${(process.env.NODE_ENV || 'development').padEnd(20)}              ║
║     API URL: http://localhost:${PORT}/api${' '.repeat(14)}║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled Rejection:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    sequelize.close().then(() => {
      console.log('Database connection closed');
      process.exit(0);
    });
  });
});

startServer();

module.exports = { app, server, io };
