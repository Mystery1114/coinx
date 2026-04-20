const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');
const { optionalAuth } = require('../middleware/auth');

// Public routes (with optional auth)
router.get('/tickers', optionalAuth, marketController.getAllTickers);
router.get('/tickers/:symbol', optionalAuth, marketController.getTicker);
router.get('/price/:symbol', optionalAuth, marketController.getCurrentPrice);
router.get('/orderbook/:symbol', optionalAuth, marketController.getOrderBook);
router.get('/trades/:symbol', optionalAuth, marketController.getRecentTrades);
router.get('/klines/:symbol', optionalAuth, marketController.getKlines);
router.get('/movers', optionalAuth, marketController.getTopMovers);
router.get('/popular', optionalAuth, marketController.getPopularPairs);
router.get('/exchange-info', optionalAuth, marketController.getExchangeInfo);

module.exports = router;
