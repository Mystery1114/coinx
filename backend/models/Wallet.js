const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Wallet = sequelize.define('Wallet', {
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
  currency: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'USDT'
  },
  balance: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false,
    defaultValue: 0.00000000
  },
  frozenBalance: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false,
    defaultValue: 0.00000000
  },
  totalDeposited: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false,
    defaultValue: 0.00000000
  },
  totalWithdrawn: {
    type: DataTypes.DECIMAL(20, 8),
    allowNull: false,
    defaultValue: 0.00000000
  },
  cryptoAddress: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  cryptoQrCode: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'wallets',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['userId', 'currency']
    }
  ]
});

// Instance method to get available balance
Wallet.prototype.getAvailableBalance = function() {
  return parseFloat(this.balance) - parseFloat(this.frozenBalance);
};

// Instance method to add balance
Wallet.prototype.addBalance = async function(amount) {
  this.balance = parseFloat(this.balance) + parseFloat(amount);
  await this.save();
};

// Instance method to subtract balance
Wallet.prototype.subtractBalance = async function(amount) {
  const available = this.getAvailableBalance();
  if (available < parseFloat(amount)) {
    throw new Error('Insufficient balance');
  }
  this.balance = parseFloat(this.balance) - parseFloat(amount);
  await this.save();
};

// Instance method to freeze balance
Wallet.prototype.freezeBalance = async function(amount) {
  const available = this.getAvailableBalance();
  if (available < parseFloat(amount)) {
    throw new Error('Insufficient balance');
  }
  this.frozenBalance = parseFloat(this.frozenBalance) + parseFloat(amount);
  await this.save();
};

// Instance method to unfreeze balance
Wallet.prototype.unfreezeBalance = async function(amount) {
  if (parseFloat(this.frozenBalance) < parseFloat(amount)) {
    throw new Error('Insufficient frozen balance');
  }
  this.frozenBalance = parseFloat(this.frozenBalance) - parseFloat(amount);
  await this.save();
};

module.exports = Wallet;
