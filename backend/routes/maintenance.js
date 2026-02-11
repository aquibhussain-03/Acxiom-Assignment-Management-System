const express = require('express');
const router = express.Router();
const {
  addMembership,
  getMembershipByNumber,
  updateMembership,
  getAllMemberships,
} = require('../controllers/maintenanceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

router.post('/membership/add', addMembership);
router.get('/membership/:membershipNumber', getMembershipByNumber);
router.put('/membership/update', updateMembership);
router.get('/membership/all', getAllMemberships);

module.exports = router;