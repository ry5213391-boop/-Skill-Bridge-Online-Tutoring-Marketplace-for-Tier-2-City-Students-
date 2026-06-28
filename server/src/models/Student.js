const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  savedTutors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutor'
  }],
  wishlist: [{
    type: String // Subject names or tutor IDs
  }],
  walletBalance: {
    type: Number,
    default: 500 // Start with default credit for testing
  },
  progress: {
    type: Map,
    of: Number, // Subject -> completion %
    default: {}
  },
  achievements: [{
    title: String,
    unlockedAt: { type: Date, default: Date.now }
  }],
  certificates: [{
    courseName: String,
    issueDate: { type: Date, default: Date.now },
    credentialId: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Student', StudentSchema);
