const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema({
  membershipNumber: {
    type: String,
    unique: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
  },
  membershipType: {
    type: String,
    enum: ['6months', '1year', '2years'],
    required: [true, 'Membership type is required'],
    default: '6months',
  },
  startDate: {
    type: Date,
    required: true,
    default: Date.now,
  },
  endDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled'],
    default: 'active',
  },
  amount: {
    type: Number,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  extensionHistory: [{
    extendedOn: {
      type: Date,
      default: Date.now,
    },
    previousEndDate: Date,
    newEndDate: Date,
    extensionType: String,
    extendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  }],
});

// Generate membership number
membershipSchema.pre('save', async function (next) {
  if (!this.membershipNumber) {
    const count = await mongoose.model('Membership').countDocuments();
    this.membershipNumber = `MEM${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Calculate end date and amount based on membership type
membershipSchema.pre('save', function (next) {
  if (this.isNew) {
    // Set amount based on membership type
    if (!this.amount) {
      switch (this.membershipType) {
        case '6months':
          this.amount = 500;
          break;
        case '1year':
          this.amount = 900;
          break;
        case '2years':
          this.amount = 1600;
          break;
      }
    }

    // Calculate end date if not provided
    if (!this.endDate) {
      const startDate = new Date(this.startDate);
      switch (this.membershipType) {
        case '6months':
          this.endDate = new Date(startDate.setMonth(startDate.getMonth() + 6));
          break;
        case '1year':
          this.endDate = new Date(startDate.setFullYear(startDate.getFullYear() + 1));
          break;
        case '2years':
          this.endDate = new Date(startDate.setFullYear(startDate.getFullYear() + 2));
          break;
      }
    }
  }
  next();
});

module.exports = mongoose.model('Membership', membershipSchema);