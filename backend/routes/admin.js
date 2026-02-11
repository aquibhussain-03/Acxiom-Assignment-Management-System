const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  addUser,
  updateUser,
  deleteUser,
  getAllVendors,
  addVendor,
  updateVendor,
  deleteVendor,
  addVendorMembership,
  getVendorMemberships,
  updateVendorMembership,
  getAllProducts,
  getPendingProducts,
  approveProduct,
  rejectProduct,
  getAdminStats,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// User management routes
router.get('/users', getAllUsers);
router.post('/users', addUser);
router.put('/users/:userId', updateUser);
router.delete('/users/:userId', deleteUser);

// Vendor management routes
router.get('/vendors', getAllVendors);
router.post('/vendors', addVendor);
router.put('/vendors/:vendorId', updateVendor);
router.delete('/vendors/:vendorId', deleteVendor);

// Vendor membership routes
router.get('/memberships', getVendorMemberships);
router.post('/memberships', addVendorMembership);
router.put('/memberships/:membershipId', updateVendorMembership);

// Product approval routes
router.get('/products', getAllProducts);
router.get('/products/pending', getPendingProducts);
router.put('/products/:productId/approve', approveProduct);
router.put('/products/:productId/reject', rejectProduct);

// Admin stats
router.get('/stats', getAdminStats);

module.exports = router;