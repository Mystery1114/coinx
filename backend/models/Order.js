const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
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
  orderId: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('buy', 'sell'),
    allowNull: false
  },
  orderType: {
    type: DataTypes.ENUM('market', 'limit'),
    allowNull: false,
    defaultValue: 'market'
  },
  symbol: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: true
  },
  amount: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false
  },
  filledAmount: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false,
    defaultValue: 0.00000000
  },
  leverage: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  margin: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('open', 'filled', 'partially_filled', 'cancelled', 'expired'),
    defaultValue: 'open'
  },
  stopLoss: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: true
  },
  takeProfit: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: true
  },
  fee: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false,
    defaultValue: 0.00000000
  },
  pnl: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: true
  },
  closedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'orders',
  timestamps: true,
  indexes: [
    {
      fields: ['userId', 'status']
    },
    {
      fields: ['symbol']
    },
    {
      fields: ['status', 'orderType']
    }
  ]
});

module.exports = Order;
