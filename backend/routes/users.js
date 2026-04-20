const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { updateProfileValidator } = require('../middleware/validator');

// Protected routes
router.get('/profile', authenticate, userController.getAccountDetails);
router.put('/profile', authenticate, updateProfileValidator, userController.updateProfile);
router.post('/avatar', authenticate, userController.uploadAvatar);
router.get('/referrals', authenticate, userController.getReferrals);
router.get('/stats', authenticate, userController.getUserStats);

module.exports = router;
