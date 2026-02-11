const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transactionNumber: {
    type: String,
    unique: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  membershipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Membership',
  },
  transactionType: {
    type: String,
    enum: ['event_registration', 'membership_payment', 'membership_renewal'],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'completed',
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'netbanking'],
    required: true,
  },
  registrationDate: {
    type: Date,
    default: Date.now,
  },
  attendanceStatus: {
    type: String,
    enum: ['registered', 'attended', 'absent', 'cancelled'],
    default: 'registered',
  },
  remarks: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Generate transaction number
transactionSchema.pre('save', async function (next) {
  if (!this.transactionNumber) {
    const count = await mongoose.model('Transaction').countDocuments();
    this.transactionNumber = `TXN${String(count + 1).padStart(8, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);