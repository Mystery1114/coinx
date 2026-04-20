const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const KYC = sequelize.define('KYC', {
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
    },
    unique: true
  },
  idCardNumber: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  idCardAddress: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  idCardFrontImage: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  idCardBackImage: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  selfieImage: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('not_submitted', 'pending', 'approved', 'rejected'),
    defaultValue: 'not_submitted'
  },
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  reviewedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  reviewedBy: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  rejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'kycs',
  timestamps: true
});

module.exports = KYC;
