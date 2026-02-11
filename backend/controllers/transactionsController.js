const Transaction = require('../models/Transaction');
const Event = require('../models/Event');
const Membership = require('../models/Membership');

// @desc    Create event registration transaction
// @route   POST /api/transactions/register-event
// @access  Private
exports.registerForEvent = async (req, res) => {
  try {
    const { eventId, paymentMethod, membershipId } = req.body;

    // Validate required fields
    if (!eventId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Event ID and payment method are required',
      });
    }

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check event capacity
    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Event is full. Registration closed.',
      });
    }

    // Check if user already registered for this event
    const existingRegistration = await Transaction.findOne({
      userId: req.user._id,
      eventId,
      transactionType: 'event_registration',
      paymentStatus: { $ne: 'failed' },
    });

    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this event',
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      userId: req.user._id,
      eventId,
      membershipId,
      transactionType: 'event_registration',
      amount: event.fee,
      paymentMethod,
      paymentStatus: 'completed',
      attendanceStatus: 'registered',
    });

    // Increment event registered count
    event.registeredCount += 1;
    await event.save();

    // Populate transaction details
    await transaction.populate('eventId', 'eventName eventDate venue');
    await transaction.populate('userId', 'username email fullName');

    res.status(201).json({
      success: true,
      message: 'Successfully registered for event',
      data: transaction,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user's transactions
// @route   GET /api/transactions/my-transactions
// @access  Private
exports.getMyTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id })
      .populate('eventId', 'eventName eventDate venue eventType')
      .populate('membershipId', 'membershipNumber membershipType')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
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

// @desc    Get all transactions (Admin only)
// @route   GET /api/transactions/all
// @access  Private (Admin)
exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate('userId', 'username email fullName')
      .populate('eventId', 'eventName eventDate venue')
      .populate('membershipId', 'membershipNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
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

// @desc    Update transaction status
// @route   PUT /api/transactions/:id/status
// @access  Private (Admin)
exports.updateTransactionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, attendanceStatus } = req.body;

    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    if (paymentStatus) {
      transaction.paymentStatus = paymentStatus;
    }

    if (attendanceStatus) {
      transaction.attendanceStatus = attendanceStatus;
    }

    await transaction.save();

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Cancel event registration
// @route   PUT /api/transactions/:id/cancel
// @access  Private
exports.cancelRegistration = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    // Check if user owns this transaction or is admin
    if (transaction.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this registration',
      });
    }

    // Update transaction status
    transaction.attendanceStatus = 'cancelled';
    transaction.paymentStatus = 'refunded';
    await transaction.save();

    // Decrement event registered count
    const event = await Event.findById(transaction.eventId);
    if (event && event.registeredCount > 0) {
      event.registeredCount -= 1;
      await event.save();
    }

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
      data: transaction,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get events available for registration
// @route   GET /api/transactions/available-events
// @access  Private
exports.getAvailableEvents = async (req, res) => {
  try {
    const events = await Event.find({
      status: 'upcoming',
      eventDate: { $gte: new Date() },
    })
      .populate('createdBy', 'username fullName')
      .sort({ eventDate: 1 });

    // Filter events that are not full
    const availableEvents = events.filter(event => event.registeredCount < event.capacity);

    res.status(200).json({
      success: true,
      count: availableEvents.length,
      data: availableEvents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};