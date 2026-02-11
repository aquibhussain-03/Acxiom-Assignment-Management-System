const express = require('express');
const router = express.Router();
const {
  addProduct,
  getVendorProducts,
  updateProduct,
  deleteProduct,
  getVendorOrders,
  updateOrderStatus,
  getVendorStats,
} = require('../controllers/vendorController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and vendor role
router.use(protect);
router.use(authorize('vendor'));

// Product routes
router.post('/products', addProduct);
router.get('/products', getVendorProducts);
router.put('/products/:productId', updateProduct);
router.delete('/products/:productId', deleteProduct);

// Order routes
router.get('/orders', getVendorOrders);
router.put('/orders/:orderId/status', updateOrderStatus);

// Stats
router.get('/stats', getVendorStats);

module.exports = router;