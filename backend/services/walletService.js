const { Wallet, Transaction } = require('../models');
const { generateTransactionId } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

class WalletService {
  // Create wallet for new user
  async createWallet(userId, currency = 'USDT') {
    try {
      // Generate crypto address (in production, use actual blockchain integration)
      const cryptoAddress = this.generateCryptoAddress(currency);
      
      const wallet = await Wallet.create({
        userId,
        currency,
        cryptoAddress,
        cryptoQrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${cryptoAddress}`
      });

      return wallet;
    } catch (error) {
      console.error('Create wallet error:', error);
      throw error;
    }
  }

  // Get or create user wallet
  async getOrCreateWallet(userId, currency = 'USDT') {
    try {
      let wallet = await Wallet.findOne({
        where: { userId, currency }
      });

      if (!wallet) {
        wallet = await this.createWallet(userId, currency);
      }

      return wallet;
    } catch (error) {
      console.error('Get or create wallet error:', error);
      throw error;
    }
  }

  // Get user wallets
  async getUserWallets(userId) {
    try {
      const wallets = await Wallet.findAll({
        where: { userId }
      });
      return wallets;
    } catch (error) {
      console.error('Get user wallets error:', error);
      throw error;
    }
  }

  // Process deposit
  async processDeposit(userId, amount, method, currency = 'USDT', metadata = {}) {
    const transaction = await require('../config/database').sequelize.transaction();
    
    try {
      const wallet = await this.getOrCreateWallet(userId, currency);
      
      // Create transaction record
      const txn = await Transaction.create({
        userId,
        transactionId: generateTransactionId(),
        type: 'deposit',
        method,
        currency,
        amount,
        status: 'pending',
        toAddress: wallet.cryptoAddress,
        description: `Deposit via ${method}`,
        metadata
      }, { transaction });

      // For crypto deposits, wait for blockchain confirmation
      // For demo, we'll auto-complete
      if (method === 'crypto') {
        // In production, this would be handled by a webhook or blockchain listener
        txn.status = 'completed';
        txn.processedAt = new Date();
        await txn.save({ transaction });

        // Update wallet balance
        wallet.balance = parseFloat(wallet.balance) + parseFloat(amount);
        wallet.totalDeposited = parseFloat(wallet.totalDeposited) + parseFloat(amount);
        await wallet.save({ transaction });
      }

      await transaction.commit();
      return { wallet, transaction: txn };
    } catch (error) {
      await transaction.rollback();
      console.error('Process deposit error:', error);
      throw error;
    }
  }

  // Process withdrawal
  async processWithdrawal(userId, amount, method, address = null, currency = 'USDT', metadata = {}) {
    const transaction = await require('../config/database').sequelize.transaction();
    
    try {
      const wallet = await Wallet.findOne({
        where: { userId, currency }
      });

      if (!wallet) {
        throw new Error('Wallet not found');
      }

      const availableBalance = wallet.getAvailableBalance();
      if (availableBalance < parseFloat(amount)) {
        throw new Error('Insufficient balance');
      }

      // Create transaction record
      const txn = await Transaction.create({
        userId,
        transactionId: generateTransactionId(),
        type: 'withdraw',
        method,
        currency,
        amount,
        status: 'pending',
        fromAddress: wallet.cryptoAddress,
        toAddress: address,
        description: `Withdrawal via ${method}`,
        metadata
      }, { transaction });

      // Freeze the amount
      wallet.frozenBalance = parseFloat(wallet.frozenBalance) + parseFloat(amount);
      await wallet.save({ transaction });

      // For demo, auto-complete after freezing
      if (method === 'crypto') {
        txn.status = 'completed';
        txn.processedAt = new Date();
        await txn.save({ transaction });

        // Update wallet
        wallet.balance = parseFloat(wallet.balance) - parseFloat(amount);
        wallet.frozenBalance = parseFloat(wallet.frozenBalance) - parseFloat(amount);
        wallet.totalWithdrawn = parseFloat(wallet.totalWithdrawn) + parseFloat(amount);
        await wallet.save({ transaction });
      }

      await transaction.commit();
      return { wallet, transaction: txn };
    } catch (error) {
      await transaction.rollback();
      console.error('Process withdrawal error:', error);
      throw error;
    }
  }

  // Get transaction history
  async getTransactionHistory(userId, options = {}) {
    try {
      const { type, status, limit = 20, offset = 0 } = options;
      
      const where = { userId };
      if (type) where.type = type;
      if (status) where.status = status;

      const transactions = await Transaction.findAndCountAll({
        where,
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return transactions;
    } catch (error) {
      console.error('Get transaction history error:', error);
      throw error;
    }
  }

  // Generate crypto address (placeholder)
  generateCryptoAddress(currency) {
    // In production, integrate with actual blockchain
    const prefix = currency.toLowerCase();
    const uuid = uuidv4().replace(/-/g, '');
    return `${prefix}_${uuid.substring(0, 34)}`;
  }

  // Get wallet stats
  async getWalletStats(userId) {
    try {
      const wallets = await Wallet.findAll({
        where: { userId }
      });

      const totalBalance = wallets.reduce((sum, w) => sum + parseFloat(w.balance), 0);
      const totalFrozen = wallets.reduce((sum, w) => sum + parseFloat(w.frozenBalance), 0);
      const totalDeposited = wallets.reduce((sum, w) => sum + parseFloat(w.totalDeposited), 0);
      const totalWithdrawn = wallets.reduce((sum, w) => sum + parseFloat(w.totalWithdrawn), 0);

      return {
        totalBalance,
        totalFrozen,
        totalAvailable: totalBalance - totalFrozen,
        totalDeposited,
        totalWithdrawn,
        wallets: wallets.map(w => ({
          currency: w.currency,
          balance: parseFloat(w.balance),
          frozenBalance: parseFloat(w.frozenBalance),
          availableBalance: w.getAvailableBalance(),
          cryptoAddress: w.cryptoAddress
        }))
      };
    } catch (error) {
      console.error('Get wallet stats error:', error);
      throw error;
    }
  }
}

module.exports = new WalletService();
