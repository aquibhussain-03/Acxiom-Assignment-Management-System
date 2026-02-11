const mongoose = require('mongoose');

const vendorMembershipSchema = new mongoose.Schema(
  {
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
    },
    planType: {
      type: String,
      enum: ['Basic', 'Premium', 'Enterprise'],
      default: 'Basic',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'cancelled'],
      default: 'active',
    },
    features: {
      maxProducts: {
        type: Number,
        default: 10,
      },
      canReceiveOrders: {
        type: Boolean,
        default: true,
      },
    },
  },
  { timestamps: true }
);

vendorMembershipSchema.pre('save', function (next) {
  if (this.endDate < new Date()) {
    this.status = 'expired';
  }
  next();
});

module.exports = mongoose.model('VendorMembership', vendorMembershipSchema);