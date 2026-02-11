const Membership = require('../models/Membership');
const Transaction = require('../models/Transaction');
const Event = require('../models/Event');

// @desc    Get membership reports
// @route   GET /api/reports/memberships
// @access  Private
exports.getMembershipReports = async (req, res) => {
  try {
    const { status, membershipType, startDate, endDate } = req.query;
    const isAdmin = req.user.role === 'admin';

    // Build query
    let query = {};

    // Regular users can only see their own membership
    if (!isAdmin) {
      query.userId = req.user._id;
    }

    if (status) {
      query.status = status;
    }

    if (membershipType) {
      query.membershipType = membershipType;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const memberships = await Membership.find(query)
      .populate('userId', 'username email fullName')
      .populate('createdBy', 'username fullName')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      total: memberships.length,
      active: memberships.filter(m => m.status === 'active').length,
      expired: memberships.filter(m => m.status === 'expired').length,
      cancelled: memberships.filter(m => m.status === 'cancelled').length,
      totalRevenue: memberships.reduce((sum, m) => sum + m.amount, 0),
    };

    res.status(200).json({
      success: true,
      stats,
      count: memberships.length,
      data: memberships,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get transaction reports
// @route   GET /api/reports/transactions
// @access  Private
exports.getTransactionReports = async (req, res) => {
  try {
    const { transactionType, paymentStatus, startDate, endDate } = req.query;
    const isAdmin = req.user.role === 'admin';

    // Build query
    let query = {};

    // Regular users can only see their own transactions
    if (!isAdmin) {
      query.userId = req.user._id;
    }

    if (transactionType) {
      query.transactionType = transactionType;
    }

    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const transactions = await Transaction.find(query)
      .populate('userId', 'username email fullName')
      .populate('eventId', 'eventName eventDate venue')
      .populate('membershipId', 'membershipNumber')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      total: transactions.length,
      totalRevenue: transactions.reduce((sum, t) => sum + (t.paymentStatus === 'completed' ? t.amount : 0), 0),
      completed: transactions.filter(t => t.paymentStatus === 'completed').length,
      pending: transactions.filter(t => t.paymentStatus === 'pending').length,
      failed: transactions.filter(t => t.paymentStatus === 'failed').length,
    };

    res.status(200).json({
      success: true,
      stats,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get event reports
// @route   GET /api/reports/events
// @access  Private
exports.getEventReports = async (req, res) => {
  try {
    const { status, eventType, startDate, endDate } = req.query;

    // Build query
    let query = {};

    if (status) {
      query.status = status;
    }

    if (eventType) {
      query.eventType = eventType;
    }

    if (startDate && endDate) {
      query.eventDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const events = await Event.find(query)
      .populate('createdBy', 'username fullName')
      .sort({ eventDate: -1 });

    // Calculate statistics
    const stats = {
      total: events.length,
      upcoming: events.filter(e => e.status === 'upcoming').length,
      ongoing: events.filter(e => e.status === 'ongoing').length,
      completed: events.filter(e => e.status === 'completed').length,
      cancelled: events.filter(e => e.status === 'cancelled').length,
      totalRevenue: events.reduce((sum, e) => sum + (e.registeredCount * e.fee), 0),
      totalRegistrations: events.reduce((sum, e) => sum + e.registeredCount, 0),
    };

    res.status(200).json({
      success: true,
      stats,
      count: events.length,
      data: events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';

    if (isAdmin) {
      // Admin sees everything
      const totalMemberships = await Membership.countDocuments();
      const activeMemberships = await Membership.countDocuments({ status: 'active' });
      const totalEvents = await Event.countDocuments();
      const upcomingEvents = await Event.countDocuments({ status: 'upcoming' });
      const totalTransactions = await Transaction.countDocuments();

      // Get revenue
      const membershipRevenue = await Membership.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);

      const transactionRevenue = await Transaction.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);

      // Get recent memberships
      const recentMemberships = await Membership.find()
        .populate('userId', 'username email')
        .sort({ createdAt: -1 })
        .limit(5);

      // Get recent transactions
      const recentTransactions = await Transaction.find()
        .populate('userId', 'username email fullName')
        .populate('eventId', 'eventName')
        .sort({ createdAt: -1 })
        .limit(5);

      res.status(200).json({
        success: true,
        data: {
          counts: {
            totalMemberships,
            activeMemberships,
            totalEvents,
            upcomingEvents,
            totalTransactions,
          },
          revenue: {
            membershipRevenue: membershipRevenue[0]?.total || 0,
            transactionRevenue: transactionRevenue[0]?.total || 0,
            totalRevenue: (membershipRevenue[0]?.total || 0) + (transactionRevenue[0]?.total || 0),
          },
          recentMemberships,
          recentTransactions,
        },
      });
    } else {
      // Regular user sees only their own data
      const userMemberships = await Membership.find({ userId: req.user._id });
      const activeMembership = userMemberships.find(m => m.status === 'active');
      const totalEvents = await Event.countDocuments();
      const upcomingEvents = await Event.countDocuments({ status: 'upcoming' });
      const myTransactions = await Transaction.find({ userId: req.user._id });

      // Get user's transaction revenue
      const myTransactionRevenue = myTransactions
        .filter(t => t.paymentStatus === 'completed')
        .reduce((sum, t) => sum + t.amount, 0);

      // Get recent transactions for this user only
      const recentTransactions = await Transaction.find({ userId: req.user._id })
        .populate('userId', 'username email fullName')
        .populate('eventId', 'eventName')
        .sort({ createdAt: -1 })
        .limit(5);

      res.status(200).json({
        success: true,
        data: {
          counts: {
            totalMemberships: userMemberships.length,
            activeMemberships: activeMembership ? 1 : 0,
            totalEvents,
            upcomingEvents,
            totalTransactions: myTransactions.length,
          },
          revenue: {
            membershipRevenue: activeMembership?.amount || 0,
            transactionRevenue: myTransactionRevenue,
            totalRevenue: (activeMembership?.amount || 0) + myTransactionRevenue,
          },
          recentMemberships: [],
          recentTransactions,
        },
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};