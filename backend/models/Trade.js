const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Trade = sequelize.define('Trade', {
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
  tradeId: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'orders',
      key: 'id'
    }
  },
  symbol: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  side: {
    type: DataTypes.ENUM('buy', 'sell'),
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false
  },
  amount: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false
  },
  total: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false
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
  leverage: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'trades',
  timestamps: true,
  indexes: [
    {
      fields: ['userId', 'symbol']
    },
    {
      fields: ['createdAt']
    }
  ]
});

module.exports = Trade;
