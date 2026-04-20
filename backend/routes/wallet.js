const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const { authenticate } = require('../middleware/auth');
const { depositValidator, withdrawValidator } = require('../middleware/validator');

// Protected routes
router.get('/', authenticate, walletController.getWallets);
router.get('/stats', authenticate, walletController.getWalletStats);
router.get('/deposit-address', authenticate, walletController.getDepositAddress);
router.post('/deposit', authenticate, depositValidator, walletController.deposit);
router.post('/withdraw', authenticate, withdrawValidator, walletController.withdraw);
router.get('/transactions', authenticate, walletController.getTransactions);
router.get('/transactions/:transactionId', authenticate, walletController.getTransactionDetails);

module.exports = router;
