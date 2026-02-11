const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  getMyTransactions,
  getAllTransactions,
  updateTransactionStatus,
  cancelRegistration,
  getAvailableEvents,
} = require('../controllers/transactionsController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// All routes require authentication
router.use(protect);

router.post('/register-event', registerForEvent);
router.get('/my-transactions', getMyTransactions);
router.get('/available-events', getAvailableEvents);
router.put('/:id/cancel', cancelRegistration);

// Admin only routes
router.get('/all', authorize('admin'), getAllTransactions);
router.put('/:id/status', authorize('admin'), updateTransactionStatus);

module.exports = router;