# Crypto Exchange Platform

A complete, production-ready Mobile-First (H5) Cryptocurrency Exchange Platform similar to WEEX, optimized for deployment on Hostinger (Node.js environment).

## Features

### Authentication System
- JWT-based authentication
- Secure password hashing with bcrypt
- User registration with referral code support
- Login with "Show Password" toggle

### User System
- Unique User ID / Member ID for each user
- Username support (any valid name)
- Profile management with avatar upload
- Referral system with commission tracking

### KYC System
- ID Card Number and Address submission
- ID Card Front/Back image upload
- Selfie upload
- Pending/Approved/Rejected status tracking
- Admin review interface

### Wallet System
- Multi-currency wallet support (USDT, BTC, ETH, etc.)
- Real-time balance tracking
- Deposit/Withdraw history
- Frozen balance for open orders

### Deposit & Withdraw System
- **Crypto Wallet**: Wallet address with QR code
- **Bank**: Redirect to customer support
- No minimum/maximum limits displayed

### Trading System
- Buy/Sell orders
- Market and Limit order types
- Leverage up to 100x
- Real-time price updates via Binance API
- Position management with PnL tracking
- Order book and recent trades

### Market Data
- Live trading pairs from Binance API
- 24h price change and volume
- Top gainers/losers
- Popular pairs
- Candlestick charts (TradingView Lightweight Charts)

### Real-Time Updates
- Socket.io for live price updates
- Order book updates
- Trade notifications

### Admin Panel
- Dashboard with statistics
- User management
- KYC review and approval
- Transaction monitoring
- Trading volume analytics

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MySQL (Sequelize ORM)
- **Real-Time**: Socket.io
- **Security**: Helmet, CORS, express-rate-limit, JWT
- **File Upload**: Multer

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **UI Library**: antd-mobile (Mobile-first components)
- **State Management**: Zustand
- **Charts**: TradingView Lightweight Charts
- **HTTP Client**: Axios

## Project Structure

```
crypto-exchange/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── kycController.js
│   │   ├── walletController.js
│   │   ├── tradingController.js
│   │   ├── marketController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── upload.js
│   │   └── validator.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Wallet.js
│   │   ├── Transaction.js
│   │   ├── KYC.js
│   │   ├── Order.js
│   │   ├── Referral.js
│   │   ├── Trade.js
│   │   └── index.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── kyc.js
│   │   ├── wallet.js
│   │   ├── trading.js
│   │   ├── market.js
│   │   └── admin.js
│   ├── services/
│   │   ├── binanceService.js
│   │   ├── walletService.js
│   │   └── tradingService.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── logger.js
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── stores/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Installation

### Prerequisites
- Node.js 18 or higher
- MySQL 5.7 or higher
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` with your configuration:
```env
NODE_ENV=production
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=crypto_exchange
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_key
BINANCE_API_URL=https://api.binance.com
```

5. Create MySQL database:
```sql
CREATE DATABASE crypto_exchange CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

6. Start the server:
```bash
npm start
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
echo "VITE_API_URL=/api" > .env
```

4. Build for production:
```bash
npm run build
```

## Deployment on Hostinger

### 1. Prepare Your Files

```bash
# Build frontend
cd frontend
npm run build

# Go back to root
cd ..

# Create deployment package
zip -r crypto-exchange.zip backend frontend/dist
```

### 2. Upload to Hostinger

1. Log in to your Hostinger control panel
2. Go to File Manager
3. Upload `crypto-exchange.zip` to the `public_html` directory
4. Extract the files

### 3. Setup Node.js Application

1. In Hostinger, go to "Advanced" > "Node.js"
2. Create a new Node.js application:
   - Application root: `backend`
   - Application URL: your domain
   - Application startup file: `server.js`
   - Node.js version: 18.x

### 4. Configure Environment Variables

1. In Hostinger, go to "Advanced" > "Environment Variables"
2. Add all variables from `.env.example`

### 5. Setup MySQL Database

1. In Hostinger, go to "Databases" > "MySQL Databases"
2. Create a new database and user
3. Update your environment variables with the database credentials

### 6. Configure Domain

1. Point your domain to the Hostinger nameservers
2. Set up SSL certificate (Let's Encrypt)

### 7. Start the Application

1. In Node.js section, start your application
2. Visit your domain to verify it's working

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user
- `PUT /api/auth/password` - Update password

### User Endpoints
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar
- `GET /api/users/referrals` - Get referrals
- `GET /api/users/stats` - Get user statistics

### KYC Endpoints
- `POST /api/kyc/submit` - Submit KYC
- `GET /api/kyc/status` - Get KYC status
- `GET /api/kyc/all` - Get all KYC (admin)
- `PUT /api/kyc/review/:id` - Review KYC (admin)

### Wallet Endpoints
- `GET /api/wallet` - Get wallets
- `GET /api/wallet/stats` - Get wallet stats
- `GET /api/wallet/deposit-address` - Get deposit address
- `POST /api/wallet/deposit` - Process deposit
- `POST /api/wallet/withdraw` - Process withdrawal
- `GET /api/wallet/transactions` - Get transactions

### Trading Endpoints
- `POST /api/trading/orders` - Create order
- `GET /api/trading/orders` - Get orders
- `DELETE /api/trading/orders/:orderId` - Cancel order
- `GET /api/trading/trades` - Get trades
- `GET /api/trading/positions` - Get open positions
- `POST /api/trading/positions/:orderId/close` - Close position

### Market Endpoints
- `GET /api/market/tickers` - Get all tickers
- `GET /api/market/tickers/:symbol` - Get ticker
- `GET /api/market/price/:symbol` - Get current price
- `GET /api/market/orderbook/:symbol` - Get order book
- `GET /api/market/trades/:symbol` - Get recent trades
- `GET /api/market/klines/:symbol` - Get kline data
- `GET /api/market/movers` - Get top movers

### Admin Endpoints
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:userId` - Get user details
- `PUT /api/admin/users/:userId/status` - Update user status
- `GET /api/admin/transactions` - Get all transactions
- `PUT /api/admin/transactions/:id/status` - Update transaction status

## Security Features

- Helmet.js for security headers
- CORS protection
- Rate limiting on auth endpoints
- JWT token authentication
- Password hashing with bcrypt
- Input validation
- SQL injection protection (Sequelize)
- XSS protection

## Mobile-First Design

The frontend is optimized for mobile devices with:
- Responsive H5 design
- Touch-friendly UI components
- Bottom navigation bar
- Swipe gestures
- Mobile-optimized charts
- Safe area support for notched devices

## License

MIT License

## Support

For support, email support@cryptoexchange.com or contact us via Telegram.
