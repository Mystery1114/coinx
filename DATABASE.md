# Database Schema Documentation

## Overview

This document describes the database schema for the Crypto Exchange Platform.

## Tables

### 1. Users

Stores user account information.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment primary key |
| userId | VARCHAR(36) | Unique user identifier (UUID) |
| username | VARCHAR(50) | User's display name |
| email | VARCHAR(100) | User's email address |
| password | VARCHAR(255) | Hashed password (bcrypt) |
| phoneNumber | VARCHAR(20) | Optional phone number |
| permanentAddress | TEXT | User's permanent address |
| avatar | VARCHAR(255) | Avatar image path |
| isVerified | BOOLEAN | Email verification status |
| isAdmin | BOOLEAN | Admin privilege flag |
| isActive | BOOLEAN | Account active status |
| lastLogin | DATETIME | Last login timestamp |
| referralCode | VARCHAR(20) | Unique referral code |
| createdAt | DATETIME | Account creation timestamp |
| updatedAt | DATETIME | Last update timestamp |

### 2. Wallets

Stores user wallet balances.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment primary key |
| userId | INTEGER (FK) | Reference to users table |
| currency | VARCHAR(20) | Currency code (USDT, BTC, etc.) |
| balance | DECIMAL(20,8) | Current balance |
| frozenBalance | DECIMAL(20,8) | Frozen balance (open orders) |
| totalDeposited | DECIMAL(20,8) | Total deposited amount |
| totalWithdrawn | DECIMAL(20,8) | Total withdrawn amount |
| cryptoAddress | VARCHAR(255) | Deposit address |
| cryptoQrCode | VARCHAR(255) | QR code image URL |
| createdAt | DATETIME | Creation timestamp |
| updatedAt | DATETIME | Last update timestamp |

### 3. Transactions

Records all financial transactions.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment primary key |
| userId | INTEGER (FK) | Reference to users table |
| transactionId | VARCHAR(50) | Unique transaction ID |
| type | ENUM | deposit, withdraw, trade, fee, referral_bonus |
| method | ENUM | bank, crypto, internal |
| currency | VARCHAR(20) | Currency code |
| amount | DECIMAL(20,8) | Transaction amount |
| fee | DECIMAL(20,8) | Transaction fee |
| status | ENUM | pending, processing, completed, failed, cancelled |
| fromAddress | VARCHAR(255) | Source address |
| toAddress | VARCHAR(255) | Destination address |
| txHash | VARCHAR(255) | Blockchain transaction hash |
| description | TEXT | Transaction description |
| processedAt | DATETIME | Processing timestamp |
| processedBy | INTEGER | Admin who processed |
| metadata | JSON | Additional data |
| createdAt | DATETIME | Creation timestamp |
| updatedAt | DATETIME | Last update timestamp |

### 4. KYCs

Stores KYC verification data.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment primary key |
| userId | INTEGER (FK) | Reference to users table |
| idCardNumber | VARCHAR(50) | ID card number |
| idCardAddress | TEXT | Address on ID card |
| idCardFrontImage | VARCHAR(255) | Front image path |
| idCardBackImage | VARCHAR(255) | Back image path |
| selfieImage | VARCHAR(255) | Selfie image path |
| status | ENUM | not_submitted, pending, approved, rejected |
| submittedAt | DATETIME | Submission timestamp |
| reviewedAt | DATETIME | Review timestamp |
| reviewedBy | INTEGER | Admin who reviewed |
| rejectionReason | TEXT | Reason for rejection |
| notes | TEXT | Admin notes |
| createdAt | DATETIME | Creation timestamp |
| updatedAt | DATETIME | Last update timestamp |

### 5. Orders

Stores trading orders.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment primary key |
| userId | INTEGER (FK) | Reference to users table |
| orderId | VARCHAR(50) | Unique order ID |
| type | ENUM | buy, sell |
| orderType | ENUM | market, limit |
| symbol | VARCHAR(20) | Trading pair (BTC/USDT) |
| price | DECIMAL(20,8) | Order price |
| amount | DECIMAL(20,8) | Order amount |
| filledAmount | DECIMAL(20,8) | Filled amount |
| leverage | INTEGER | Leverage multiplier |
| margin | DECIMAL(20,8) | Required margin |
| status | ENUM | open, filled, partially_filled, cancelled, expired |
| stopLoss | DECIMAL(20,8) | Stop loss price |
| takeProfit | DECIMAL(20,8) | Take profit price |
| fee | DECIMAL(20,8) | Trading fee |
| pnl | DECIMAL(20,8) | Profit/Loss |
| closedAt | DATETIME | Close timestamp |
| metadata | JSON | Additional data |
| createdAt | DATETIME | Creation timestamp |
| updatedAt | DATETIME | Last update timestamp |

### 6. Trades

Records executed trades.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment primary key |
| userId | INTEGER (FK) | Reference to users table |
| tradeId | VARCHAR(50) | Unique trade ID |
| orderId | INTEGER (FK) | Reference to orders table |
| symbol | VARCHAR(20) | Trading pair |
| side | ENUM | buy, sell |
| price | DECIMAL(20,8) | Execution price |
| amount | DECIMAL(20,8) | Trade amount |
| total | DECIMAL(20,8) | Total value |
| fee | DECIMAL(20,8) | Trading fee |
| pnl | DECIMAL(20,8) | Profit/Loss |
| leverage | INTEGER | Leverage used |
| metadata | JSON | Additional data |
| createdAt | DATETIME | Trade timestamp |
| updatedAt | DATETIME | Last update timestamp |

### 7. Referrals

Tracks referral relationships.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment primary key |
| referrerId | INTEGER (FK) | User who referred |
| referredId | INTEGER (FK) | User who was referred |
| referralCode | VARCHAR(20) | Code used |
| commissionEarned | DECIMAL(20,8) | Total commission |
| status | ENUM | active, inactive |
| metadata | JSON | Additional data |
| createdAt | DATETIME | Creation timestamp |
| updatedAt | DATETIME | Last update timestamp |

## Indexes

### Users
- UNIQUE: userId, email, username, referralCode
- INDEX: isActive, isAdmin

### Wallets
- UNIQUE: userId + currency
- INDEX: userId

### Transactions
- UNIQUE: transactionId
- INDEX: userId, type, status, createdAt

### KYCs
- UNIQUE: userId
- INDEX: status

### Orders
- UNIQUE: orderId
- INDEX: userId, status, symbol

### Trades
- UNIQUE: tradeId
- INDEX: userId, symbol, createdAt

### Referrals
- UNIQUE: referrerId + referredId
- INDEX: referralCode

## Relationships

```
Users ||--o{ Wallets : has
Users ||--o{ Transactions : has
Users ||--o| KYCs : has
Users ||--o{ Orders : places
Users ||--o{ Trades : executes
Users ||--o{ Referrals : refers
Users ||--o{ Referrals : referred_by
Orders ||--o{ Trades : generates
```

## Database Setup

### Create Database
```sql
CREATE DATABASE crypto_exchange 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
```

### Run Migrations
The application uses Sequelize ORM which automatically creates tables on first run.

### Manual Table Creation (Optional)
If you prefer to create tables manually, you can use the Sequelize sync feature:

```javascript
const { syncModels } = require('./models');
// Force: true will drop and recreate tables (use with caution)
syncModels(false); // false = don't force, only create if not exists
```

## Backup and Restore

### Backup
```bash
mysqldump -u root -p crypto_exchange > backup.sql
```

### Restore
```bash
mysql -u root -p crypto_exchange < backup.sql
```
