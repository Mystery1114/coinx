const express = require('express');
const router = express.Router();
const kycController = require('../controllers/kycController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { kycSubmitValidator, kycReviewValidator } = require('../middleware/validator');

// User routes
router.post('/submit', authenticate, kycSubmitValidator, kycController.submitKYC);
router.get('/status', authenticate, kycController.getKYCStatus);

// Admin routes
router.get('/all', authenticate, requireAdmin, kycController.getAllKYC);
router.get('/stats', authenticate, requireAdmin, kycController.getKYCStats);
router.put('/review/:id', authenticate, requireAdmin, kycReviewValidator, kycController.reviewKYC);

module.exports = router;
