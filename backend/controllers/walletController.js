const walletService = require('../services/walletService');
const { Wallet, Transaction } = require('../models');

// Get user wallets
exports.getWallets = async (req, res) => {
  try {
    const wallets = await walletService.getUserWallets(req.user.id);

    res.json({
      success: true,
      data: wallets.map(w => ({
        currency: w.currency,
        balance: parseFloat(w.balance),
        frozenBalance: parseFloat(w.frozenBalance),
        availableBalance: w.getAvailableBalance(),
        totalDeposited: parseFloat(w.totalDeposited),
        totalWithdrawn: parseFloat(w.totalWithdrawn),
        cryptoAddress: w.cryptoAddress,
        cryptoQrCode: w.cryptoQrCode
      }))
    });
  } catch (error) {
    console.error('Get wallets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get wallets'
    });
  }
};

// Get wallet statistics
exports.getWalletStats = async (req, res) => {
  try {
    const stats = await walletService.getWalletStats(req.user.id);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get wallet stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get wallet statistics'
    });
  }
};

// Get deposit address
exports.getDepositAddress = async (req, res) => {
  try {
    const { currency = 'USDT' } = req.query;
    
    const wallet = await walletService.getOrCreateWallet(req.user.id, currency);

    res.json({
      success: true,
      data: {
        currency,
        address: wallet.cryptoAddress,
        qrCode: wallet.cryptoQrCode,
        network: currency === 'USDT' ? 'TRC20' : currency
      }
    });
  } catch (error) {
    console.error('Get deposit address error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get deposit address'
    });
  }
};

// Process deposit
exports.deposit = async (req, res) => {
  try {
    const { amount, method, currency = 'USDT' } = req.body;

    if (method === 'bank') {
      // Return support info for bank deposits
      return res.json({
        success: true,
        data: {
          redirectToSupport: true,
          message: 'Please contact customer support for bank deposit instructions',
          supportUrl: '/support/deposit'
        }
      });
    }

    // Process crypto deposit
    const result = await walletService.processDeposit(
      req.user.id,
      amount,
      method,
      currency
    );

    res.json({
      success: true,
      message: 'Deposit initiated successfully',
      data: {
        transactionId: result.transaction.transactionId,
        status: result.transaction.status,
        amount: parseFloat(result.transaction.amount),
        currency: result.transaction.currency,
        walletAddress: result.wallet.cryptoAddress
      }
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process deposit'
    });
  }
};

// Process withdrawal
exports.withdraw = async (req, res) => {
  try {
    const { amount, method, address, currency = 'USDT' } = req.body;

    if (method === 'bank') {
      // Return support info for bank withdrawals
      return res.json({
        success: true,
        data: {
          redirectToSupport: true,
          message: 'Please contact customer support for bank withdrawal instructions',
          supportUrl: '/support/withdraw'
        }
      });
    }

    if (method === 'crypto' && !address) {
      return res.status(400).json({
        success: false,
        message: 'Wallet address is required for crypto withdrawal'
      });
    }

    // Process crypto withdrawal
    const result = await walletService.processWithdrawal(
      req.user.id,
      amount,
      method,
      address,
      currency
    );

    res.json({
      success: true,
      message: 'Withdrawal initiated successfully',
      data: {
        transactionId: result.transaction.transactionId,
        status: result.transaction.status,
        amount: parseFloat(result.transaction.amount),
        currency: result.transaction.currency,
        toAddress: result.transaction.toAddress
      }
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process withdrawal'
    });
  }
};

// Get transaction history
exports.getTransactions = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 20 } = req.query;

    const result = await walletService.getTransactionHistory(req.user.id, {
      type,
      status,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    res.json({
      success: true,
      data: {
        total: result.count,
        page: parseInt(page),
        totalPages: Math.ceil(result.count / parseInt(limit)),
        transactions: result.rows.map(t => ({
          transactionId: t.transactionId,
          type: t.type,
          method: t.method,
          currency: t.currency,
          amount: parseFloat(t.amount),
          fee: parseFloat(t.fee),
          status: t.status,
          fromAddress: t.fromAddress,
          toAddress: t.toAddress,
          txHash: t.txHash,
          description: t.description,
          createdAt: t.createdAt,
          processedAt: t.processedAt
        }))
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get transaction history'
    });
  }
};

// Get transaction details
exports.getTransactionDetails = async (req, res) => {
  try {
    const { transactionId } = req.params;

    const transaction = await Transaction.findOne({
      where: { transactionId, userId: req.user.id }
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: {
        transactionId: transaction.transactionId,
        type: transaction.type,
        method: transaction.method,
        currency: transaction.currency,
        amount: parseFloat(transaction.amount),
        fee: parseFloat(transaction.fee),
        status: transaction.status,
        fromAddress: transaction.fromAddress,
        toAddress: transaction.toAddress,
        txHash: transaction.txHash,
        description: transaction.description,
        metadata: transaction.metadata,
        createdAt: transaction.createdAt,
        processedAt: transaction.processedAt
      }
    });
  } catch (error) {
    console.error('Get transaction details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get transaction details'
    });
  }
};
