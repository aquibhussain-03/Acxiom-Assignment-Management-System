const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  eventName: {
    type: String,
    required: [true, 'Event name is required'],
    trim: true,
  },
  eventType: {
    type: String,
    required: [true, 'Event type is required'],
    enum: ['Conference', 'Workshop', 'Seminar', 'Meetup', 'Training', 'Other'],
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
  },
  eventDate: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required'],
  },
  endTime: {
    type: String,
    required: [true, 'End time is required'],
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: 1,
  },
  registeredCount: {
    type: Number,
    default: 0,
  },
  fee: {
    type: Number,
    required: true,
    default: 0,
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming',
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
});

module.exports = mongoose.model('Event', eventSchema);