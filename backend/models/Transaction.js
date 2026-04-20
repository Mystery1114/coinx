const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  transactionId: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('deposit', 'withdraw', 'trade', 'fee', 'referral_bonus'),
    allowNull: false
  },
  method: {
    type: DataTypes.ENUM('bank', 'crypto', 'internal'),
    allowNull: true
  },
  currency: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'USDT'
  },
  amount: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false
  },
  fee: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false,
    defaultValue: 0.00000000
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'cancelled'),
    defaultValue: 'pending'
  },
  fromAddress: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  toAddress: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  txHash: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  processedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  processedBy: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'transactions',
  timestamps: true,
  indexes: [
    {
      fields: ['userId', 'type']
    },
    {
      fields: ['status']
    },
    {
      fields: ['createdAt']
    }
  ]
});

module.exports = Transaction;
