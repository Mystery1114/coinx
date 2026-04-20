const { KYC, User } = require('../models');
const { kycUpload, handleUploadError } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// Submit KYC
exports.submitKYC = [
  handleUploadError(kycUpload.fields([
    { name: 'idCardFront', maxCount: 1 },
    { name: 'idCardBack', maxCount: 1 },
    { name: 'selfie', maxCount: 1 }
  ])),
  async (req, res) => {
    try {
      const { idCardNumber, idCardAddress } = req.body;
      const userId = req.user.id;

      // Check if KYC already submitted
      let kyc = await KYC.findOne({ where: { userId } });

      if (kyc && kyc.status === 'approved') {
        return res.status(400).json({
          success: false,
          message: 'KYC already approved'
        });
      }

      if (kyc && kyc.status === 'pending') {
        return res.status(400).json({
          success: false,
          message: 'KYC already submitted and pending review'
        });
      }

      // Get file paths
      const idCardFrontImage = req.files['idCardFront']?.[0]?.filename 
        ? `/uploads/kyc/${req.files['idCardFront'][0].filename}` 
        : null;
      const idCardBackImage = req.files['idCardBack']?.[0]?.filename 
        ? `/uploads/kyc/${req.files['idCardBack'][0].filename}` 
        : null;
      const selfieImage = req.files['selfie']?.[0]?.filename 
        ? `/uploads/kyc/${req.files['selfie'][0].filename}` 
        : null;

      // Validate required files
      if (!idCardFrontImage || !idCardBackImage || !selfieImage) {
        // Clean up uploaded files if validation fails
        Object.values(req.files || {}).flat().forEach(file => {
          fs.unlink(file.path, () => {});
        });

        return res.status(400).json({
          success: false,
          message: 'All KYC documents are required (ID front, ID back, selfie)'
        });
      }

      // Create or update KYC
      if (kyc) {
        // Delete old files
        if (kyc.idCardFrontImage) {
          fs.unlink(path.join('./uploads/kyc', path.basename(kyc.idCardFrontImage)), () => {});
        }
        if (kyc.idCardBackImage) {
          fs.unlink(path.join('./uploads/kyc', path.basename(kyc.idCardBackImage)), () => {});
        }
        if (kyc.selfieImage) {
          fs.unlink(path.join('./uploads/kyc', path.basename(kyc.selfieImage)), () => {});
        }

        kyc.idCardNumber = idCardNumber;
        kyc.idCardAddress = idCardAddress;
        kyc.idCardFrontImage = idCardFrontImage;
        kyc.idCardBackImage = idCardBackImage;
        kyc.selfieImage = selfieImage;
        kyc.status = 'pending';
        kyc.submittedAt = new Date();
        kyc.rejectionReason = null;
        await kyc.save();
      } else {
        kyc = await KYC.create({
          userId,
          idCardNumber,
          idCardAddress,
          idCardFrontImage,
          idCardBackImage,
          selfieImage,
          status: 'pending',
          submittedAt: new Date()
        });
      }

      res.json({
        success: true,
        message: 'KYC submitted successfully. Pending verification.',
        data: {
          status: kyc.status,
          submittedAt: kyc.submittedAt
        }
      });
    } catch (error) {
      // Clean up uploaded files on error
      Object.values(req.files || {}).flat().forEach(file => {
        fs.unlink(file.path, () => {});
      });

      console.error('Submit KYC error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit KYC'
      });
    }
  }
];

// Get KYC status
exports.getKYCStatus = async (req, res) => {
  try {
    const kyc = await KYC.findOne({
      where: { userId: req.user.id }
    });

    if (!kyc) {
      return res.json({
        success: true,
        data: {
          status: 'not_submitted'
        }
      });
    }

    res.json({
      success: true,
      data: {
        status: kyc.status,
        submittedAt: kyc.submittedAt,
        reviewedAt: kyc.reviewedAt,
        rejectionReason: kyc.rejectionReason,
        notes: kyc.notes
      }
    });
  } catch (error) {
    console.error('Get KYC status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get KYC status'
    });
  }
};

// Admin: Get all KYC submissions
exports.getAllKYC = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const where = {};
    if (status) where.status = status;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: kycs } = await KYC.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['userId', 'username', 'email', 'createdAt']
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
        kycs: kycs.map(k => ({
          id: k.id,
          user: k.user.getPublicProfile(),
          status: k.status,
          submittedAt: k.submittedAt,
          reviewedAt: k.reviewedAt,
          idCardNumber: k.idCardNumber,
          idCardAddress: k.idCardAddress,
          idCardFrontImage: k.idCardFrontImage,
          idCardBackImage: k.idCardBackImage,
          selfieImage: k.selfieImage,
          rejectionReason: k.rejectionReason,
          notes: k.notes
        }))
      }
    });
  } catch (error) {
    console.error('Get all KYC error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get KYC submissions'
    });
  }
};

// Admin: Review KYC
exports.reviewKYC = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    const kyc = await KYC.findByPk(id, {
      include: [{
        model: User,
        as: 'user'
      }]
    });

    if (!kyc) {
      return res.status(404).json({
        success: false,
        message: 'KYC submission not found'
      });
    }

    if (kyc.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'KYC has already been reviewed'
      });
    }

    // Update KYC status
    kyc.status = status;
    kyc.reviewedAt = new Date();
    kyc.reviewedBy = req.user.id;

    if (status === 'rejected') {
      kyc.rejectionReason = rejectionReason || 'Documents did not meet requirements';
    }

    await kyc.save();

    // Update user verification status if approved
    if (status === 'approved') {
      kyc.user.isVerified = true;
      await kyc.user.save();
    }

    res.json({
      success: true,
      message: `KYC ${status} successfully`,
      data: {
        id: kyc.id,
        status: kyc.status,
        reviewedAt: kyc.reviewedAt,
        rejectionReason: kyc.rejectionReason
      }
    });
  } catch (error) {
    console.error('Review KYC error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to review KYC'
    });
  }
};

// Admin: Get KYC statistics
exports.getKYCStats = async (req, res) => {
  try {
    const { sequelize } = require('../config/database');

    const stats = await KYC.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    const total = await KYC.count();

    res.json({
      success: true,
      data: {
        total,
        byStatus: stats.reduce((acc, s) => {
          acc[s.status] = parseInt(s.count);
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get KYC stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get KYC statistics'
    });
  }
};
