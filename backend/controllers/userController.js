const { User, KYC, Referral } = require('../models');
const { avatarUpload, handleUploadError } = require('../middleware/upload');

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { username, phoneNumber, permanentAddress } = req.body;
    const userId = req.user.id;

    const user = await User.findByPk(userId);

    // Check username uniqueness if changing
    if (username && username !== user.username) {
      const existing = await User.findOne({ where: { username } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Username already taken'
        });
      }
    }

    // Update fields
    if (username) user.username = username;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
    if (permanentAddress !== undefined) user.permanentAddress = permanentAddress;

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

// Upload avatar
exports.uploadAvatar = [
  handleUploadError(avatarUpload.single('avatar')),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const user = await User.findByPk(req.user.id);
      user.avatar = `/uploads/avatars/${req.file.filename}`;
      await user.save();

      res.json({
        success: true,
        message: 'Avatar uploaded successfully',
        data: {
          avatar: user.avatar
        }
      });
    } catch (error) {
      console.error('Upload avatar error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload avatar'
      });
    }
  }
];

// Get user referrals
exports.getReferrals = async (req, res) => {
  try {
    const referrals = await Referral.findAll({
      where: { referrerId: req.user.id },
      include: [{
        model: User,
        as: 'referred',
        attributes: ['userId', 'username', 'createdAt']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        referralCode: req.user.referralCode,
        totalReferrals: referrals.length,
        totalCommission: referrals.reduce((sum, r) => sum + parseFloat(r.commissionEarned), 0),
        referrals: referrals.map(r => ({
          user: r.referred.getPublicProfile(),
          commissionEarned: parseFloat(r.commissionEarned),
          joinedAt: r.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Get referrals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get referrals'
    });
  }
};

// Get account details
exports.getAccountDetails = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    const kyc = await KYC.findOne({
      where: { userId: user.id }
    });

    const referrals = await Referral.count({
      where: { referrerId: user.id }
    });

    res.json({
      success: true,
      data: {
        userId: user.userId,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
        permanentAddress: user.permanentAddress,
        avatar: user.avatar,
        isVerified: user.isVerified,
        referralCode: user.referralCode,
        totalReferrals: referrals,
        kycStatus: kyc ? kyc.status : 'not_submitted',
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('Get account details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get account details'
    });
  }
};

// Get user statistics
exports.getUserStats = async (req, res) => {
  try {
    const { Order, Trade, Transaction } = require('../models');
    const { sequelize } = require('../config/database');

    const userId = req.user.id;

    // Get various stats
    const [
      totalOrders,
      totalTrades,
      totalTransactions,
      totalDeposits,
      totalWithdrawals
    ] = await Promise.all([
      Order.count({ where: { userId } }),
      Trade.count({ where: { userId } }),
      Transaction.count({ where: { userId } }),
      Transaction.sum('amount', { 
        where: { userId, type: 'deposit', status: 'completed' } 
      }),
      Transaction.sum('amount', { 
        where: { userId, type: 'withdraw', status: 'completed' } 
      })
    ]);

    // Get trading PnL
    const tradingPnL = await Order.sum('pnl', { where: { userId } }) || 0;

    res.json({
      success: true,
      data: {
        totalOrders,
        totalTrades,
        totalTransactions,
        totalDeposits: parseFloat(totalDeposits) || 0,
        totalWithdrawals: parseFloat(totalWithdrawals) || 0,
        tradingPnL: parseFloat(tradingPnL),
        netFlow: (parseFloat(totalDeposits) || 0) - (parseFloat(totalWithdrawals) || 0)
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user statistics'
    });
  }
};
