const mongoose = require('mongoose');

const TutorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    default: ''
  },
  teachingStyle: {
    type: String,
    default: ''
  },
  education: [{
    degree: String,
    institution: String,
    startYear: String,
    endYear: String
  }],
  experience: [{
    role: String,
    company: String,
    startYear: String,
    endYear: String
  }],
  skills: [String],
  subjects: [String],
  languages: [String],
  hourlyRate: {
    type: Number,
    required: true,
    default: 300 // INR per hour
  },
  pricing: {
    weekly: { type: Number, default: 0 },
    monthly: { type: Number, default: 0 }
  },
  verificationStatus: {
    type: String,
    enum: ['unverified', 'pending', 'approved', 'rejected'],
    default: 'unverified'
  },
  documents: {
    resumeUrl: { type: String, default: '' },
    degreeUrl: { type: String, default: '' },
    certificatesUrl: { type: String, default: '' },
    demoVideoUrl: { type: String, default: '' }
  },
  portfolio: [{
    title: String,
    description: String,
    url: String
  }],
  availability: [{
    day: {
      type: String, // 'Monday', 'Tuesday', etc.
      required: true
    },
    slots: [{
      start: String, // '09:00'
      end: String,   // '10:00'
      isBooked: { type: Boolean, default: false }
    }]
  }],
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  walletBalance: {
    type: Number,
    default: 0
  },
  badges: [String] // e.g., 'Popular', 'Top Rated', 'Expert'
}, {
  timestamps: true
});

module.exports = mongoose.model('Tutor', TutorSchema);
