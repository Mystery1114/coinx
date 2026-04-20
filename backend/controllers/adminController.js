const { User, KYC, Order, Trade, Transaction, Wallet, Referral } = require('../models');
const { sequelize } = require('../config/database');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalOrders,
      totalTrades,
      totalTransactions,
      totalVolume,
      pendingKYC,
      totalDeposits,
      totalWithdrawals
    ] = await Promise.all([
      User.count(),
      Order.count(),
      Trade.count(),
      Transaction.count(),
      Trade.sum('total'),
      KYC.count({ where: { status: 'pending' } }),
      Transaction.sum('amount', { where: { type: 'deposit', status: 'completed' } }),
      Transaction.sum('amount', { where: { type: 'withdraw', status: 'completed' } })
    ]);

    // Get recent users
    const recentUsers = await User.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      attributes: ['userId', 'username', 'email', 'createdAt', 'isActive']
    });

    // Get recent transactions
    const recentTransactions = await Transaction.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      include: [{
        model: User,
        as: 'user',
        attributes: ['username', 'email']
      }]
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalOrders,
          totalTrades,
          totalTransactions,
          totalVolume: parseFloat(totalVolume) || 0,
          pendingKYC,
          totalDeposits: parseFloat(totalDeposits) || 0,
          totalWithdrawals: parseFloat(totalWithdrawals) || 0
        },
        recentUsers: recentUsers.map(u => ({
          userId: u.userId,
          username: u.username,
          email: u.email,
          createdAt: u.createdAt,
          isActive: u.isActive
        })),
        recentTransactions: recentTransactions.map(t => ({
          transactionId: t.transactionId,
          type: t.type,
          amount: parseFloat(t.amount),
          currency: t.currency,
          status: t.status,
          user: t.user ? {
            username: t.user.username,
            email: t.user.email
          } : null,
          createdAt: t.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard statistics'
    });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;

    const where = {};
    
    if (search) {
      where[sequelize.Op.or] = [
        { username: { [sequelize.Op.like]: `%${search}%` } },
        { email: { [sequelize.Op.like]: `%${search}%` } },
        { userId: { [sequelize.Op.like]: `%${search}%` } }
      ];
    }
    
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: users } = await User.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
      attributes: { exclude: ['password'] }
    });

    // Get wallet info for each user
    const usersWithWallets = await Promise.all(
      users.map(async (user) => {
        const wallet = await Wallet.findOne({ where: { userId: user.id, currency: 'USDT' } });
        const kyc = await KYC.findOne({ where: { userId: user.id } });
        
        return {
          ...user.getPublicProfile(),
          balance: wallet ? parseFloat(wallet.balance) : 0,
          kycStatus: kyc ? kyc.status : 'not_submitted'
        };
      })
    );

    res.json({
      success: true,
      data: {
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / parseInt(limit)),
        users: usersWithWallets
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    });
  }
};

// Get user details
exports.getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findOne({
      where: { userId },
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user data
    const [wallets, kyc, orders, trades, transactions, referrals] = await Promise.all([
      Wallet.findAll({ where: { userId: user.id } }),
      KYC.findOne({ where: { userId: user.id } }),
      Order.findAll({ where: { userId: user.id }, order: [['createdAt', 'DESC']], limit: 10 }),
      Trade.findAll({ where: { userId: user.id }, order: [['createdAt', 'DESC']], limit: 10 }),
      Transaction.findAll({ where: { userId: user.id }, order: [['createdAt', 'DESC']], limit: 10 }),
      Referral.count({ where: { referrerId: user.id } })
    ]);

    res.json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        wallets: wallets.map(w => ({
          currency: w.currency,
          balance: parseFloat(w.balance),
          frozenBalance: parseFloat(w.frozenBalance),
          availableBalance: w.getAvailableBalance()
        })),
        kyc: kyc ? {
          status: kyc.status,
          idCardNumber: kyc.idCardNumber,
          submittedAt: kyc.submittedAt,
          reviewedAt: kyc.reviewedAt,
          rejectionReason: kyc.rejectionReason
        } : null,
        orders: orders.map(o => ({
          orderId: o.orderId,
          type: o.type,
          symbol: o.symbol,
          price: parseFloat(o.price),
          amount: parseFloat(o.amount),
          status: o.status,
          createdAt: o.createdAt
        })),
        trades: trades.map(t => ({
          tradeId: t.tradeId,
          symbol: t.symbol,
          side: t.side,
          price: parseFloat(t.price),
          amount: parseFloat(t.amount),
          createdAt: t.createdAt
        })),
        transactions: transactions.map(t => ({
          transactionId: t.transactionId,
          type: t.type,
          amount: parseFloat(t.amount),
          status: t.status,
          createdAt: t.createdAt
        })),
        referralCount: referrals
      }
    });
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user details'
    });
  }
};

// Update user status
exports.updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await User.findOne({ where: { userId } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: {
        userId: user.userId,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
};

// Get all transactions
exports.getAllTransactions = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 20 } = req.query;

    const where = {};
    if (type) where.type = type;
    if (status) where.status = status;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: transactions } = await Transaction.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['userId', 'username', 'email']
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / parseInt(limit)),
        transactions: transactions.map(t => ({
          transactionId: t.transactionId,
          user: t.user ? {
            userId: t.user.userId,
            username: t.user.username,
            email: t.user.email
          } : null,
          type: t.type,
          method: t.method,
          currency: t.currency,
          amount: parseFloat(t.amount),
          fee: parseFloat(t.fee),
          status: t.status,
          createdAt: t.createdAt,
          processedAt: t.processedAt
        }))
      }
    });
  } catch (error) {
    console.error('Get all transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get transactions'
    });
  }
};

// Update transaction status
exports.updateTransactionStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { status } = req.body;

    const transaction = await Transaction.findOne({ where: { transactionId } });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    transaction.status = status;
    transaction.processedAt = new Date();
    transaction.processedBy = req.user.id;
    await transaction.save();

    // Update wallet if completing deposit/withdrawal
    if (status === 'completed') {
      const wallet = await Wallet.findOne({
        where: { userId: transaction.userId, currency: transaction.currency }
      });

      if (wallet) {
        if (transaction.type === 'deposit') {
          wallet.balance = parseFloat(wallet.balance) + parseFloat(transaction.amount);
          wallet.totalDeposited = parseFloat(wallet.totalDeposited) + parseFloat(transaction.amount);
        } else if (transaction.type === 'withdraw') {
          wallet.totalWithdrawn = parseFloat(wallet.totalWithdrawn) + parseFloat(transaction.amount);
        }
        await wallet.save();
      }
    }

    res.json({
      success: true,
      message: 'Transaction status updated successfully',
      data: {
        transactionId: transaction.transactionId,
        status: transaction.status,
        processedAt: transaction.processedAt
      }
    });
  } catch (error) {
    console.error('Update transaction status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update transaction status'
    });
  }
};

// Get trading statistics
exports.getTradingStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = {};
    if (startDate && endDate) {
      where.createdAt = {
        [sequelize.Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const [
      totalOrders,
      totalTrades,
      totalVolume,
      avgOrderSize,
      topTradedPairs
    ] = await Promise.all([
      Order.count({ where }),
      Trade.count({ where }),
      Trade.sum('total', { where }),
      Trade.findAll({
        where,
        attributes: [
          [sequelize.fn('AVG', sequelize.col('total')), 'avg']
        ],
        raw: true
      }),
      Trade.findAll({
        where,
        attributes: [
          'symbol',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
          [sequelize.fn('SUM', sequelize.col('total')), 'volume']
        ],
        group: ['symbol'],
        order: [[sequelize.fn('SUM', sequelize.col('total')), 'DESC']],
        limit: 10,
        raw: true
      })
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        totalTrades,
        totalVolume: parseFloat(totalVolume) || 0,
        avgOrderSize: parseFloat(avgOrderSize[0]?.avg) || 0,
        topTradedPairs: topTradedPairs.map(p => ({
          symbol: p.symbol,
          tradeCount: parseInt(p.count),
          volume: parseFloat(p.volume)
        }))
      }
    });
  } catch (error) {
    console.error('Get trading stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get trading statistics'
    });
  }
};
