const express = require('express');
const router = express.Router();
const {
  getMembershipReports,
  getTransactionReports,
  getEventReports,
  getDashboardStats,
} = require('../controllers/reportsController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.get('/memberships', getMembershipReports);
router.get('/transactions', getTransactionReports);
router.get('/events', getEventReports);
router.get('/dashboard', getDashboardStats);

module.exports = router;