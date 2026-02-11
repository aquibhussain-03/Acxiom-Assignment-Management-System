const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  registerVendor,
  loginVendor,
  registerAdmin,
  loginAdmin,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// User routes
router.post('/user/register', registerUser);
router.post('/user/login', loginUser);

// Vendor routes
router.post('/vendor/register', registerVendor);
router.post('/vendor/login', loginVendor);

// Admin routes
router.post('/admin/register', registerAdmin);
router.post('/admin/login', loginAdmin);

// Get current user/vendor
router.get('/me', protect, getMe);

module.exports = router;