const { sequelize } = require('../config/database');
const User = require('./User');
const Wallet = require('./Wallet');
const Transaction = require('./Transaction');
const KYC = require('./KYC');
const Order = require('./Order');
const Referral = require('./Referral');
const Trade = require('./Trade');

// Define associations
User.hasOne(Wallet, { foreignKey: 'userId', as: 'wallet' });
Wallet.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Transaction, { foreignKey: 'userId', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(KYC, { foreignKey: 'userId', as: 'kyc' });
KYC.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Referral, { foreignKey: 'referrerId', as: 'referrals' });
Referral.belongsTo(User, { foreignKey: 'referrerId', as: 'referrer' });

User.hasMany(Referral, { foreignKey: 'referredId', as: 'referredBy' });
Referral.belongsTo(User, { foreignKey: 'referredId', as: 'referred' });

User.hasMany(Trade, { foreignKey: 'userId', as: 'trades' });
Trade.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Sync all models
const syncModels = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('All models synchronized successfully.');
  } catch (error) {
    console.error('Error synchronizing models:', error.message);
  }
};

module.exports = {
  sequelize,
  User,
  Wallet,
  Transaction,
  KYC,
  Order,
  Referral,
  Trade,
  syncModels
};
