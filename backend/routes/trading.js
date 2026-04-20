const express = require('express');
const router = express.Router();
const tradingController = require('../controllers/tradingController');
const { authenticate } = require('../middleware/auth');
const { orderValidator } = require('../middleware/validator');

// Protected routes
router.post('/orders', authenticate, orderValidator, tradingController.createOrder);
router.get('/orders', authenticate, tradingController.getOrders);
router.delete('/orders/:orderId', authenticate, tradingController.cancelOrder);
router.get('/trades', authenticate, tradingController.getTrades);
router.get('/positions', authenticate, tradingController.getOpenPositions);
router.post('/positions/:orderId/close', authenticate, tradingController.closePosition);
router.get('/stats', authenticate, tradingController.getTradingStats);

module.exports = router;
