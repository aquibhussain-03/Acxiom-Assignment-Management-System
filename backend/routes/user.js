const express = require('express');
const router = express.Router();
const {
  getVendorsByCategory,
  getVendorProducts,
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  checkout,
  getUserOrders,
  getOrderById,
  addGuest,
  getUserGuests,
  deleteGuest,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and user role
router.use(protect);
router.use(authorize('user'));

// Vendor browsing
router.get('/vendors', getVendorsByCategory);
router.get('/vendors/:vendorId/products', getVendorProducts);

// Cart routes
router.get('/cart', getCart);
router.post('/cart', addToCart);
router.put('/cart', updateCartItem);
router.delete('/cart/:productId', removeFromCart);

// Order routes
router.post('/checkout', checkout);
router.get('/orders', getUserOrders);
router.get('/orders/:orderId', getOrderById);

// Guest list routes
router.post('/guests', addGuest);
router.get('/guests', getUserGuests);
router.delete('/guests/:guestId', deleteGuest);

module.exports = router;