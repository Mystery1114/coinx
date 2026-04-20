const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// All admin routes require authentication and admin privileges
router.use(authenticate, requireAdmin);

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// Users
router.get('/users', adminController.getAllUsers);
router.get('/users/:userId', adminController.getUserDetails);
router.put('/users/:userId/status', adminController.updateUserStatus);

// Transactions
router.get('/transactions', adminController.getAllTransactions);
router.put('/transactions/:transactionId/status', adminController.updateTransactionStatus);

// Trading
router.get('/trading-stats', adminController.getTradingStats);

module.exports = router;
