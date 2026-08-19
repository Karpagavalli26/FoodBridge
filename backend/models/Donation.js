const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  foodName: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['cooked', 'raw', 'bakery', 'dairy', 'canned', 'other'],
    required: true
  },
  quantity: {
    type: String,
    required: true
  },
  preparationTime: {
    type: Date,
    required: true
  },
  expiryTime: {
    type: Date,
    required: true
  },
  pickupLocation: {
    address: {
      type: String,
      required: true
    }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  imageUrl: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['available', 'claimed', 'delivered', 'cancelled'],
    default: 'available'
  },
  aiAnalysis: {
    classification: { type: String, default: '' },
    freshnessEstimation: { type: Number, default: 100 },
    urgency: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'low' },
    priorityScore: { type: Number, default: 0 },
    recommendations: [{ type: String }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

DonationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Donation', DonationSchema);
