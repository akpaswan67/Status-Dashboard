const mongoose = require('mongoose');

const incidentUpdateSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['Investigating', 'Identified', 'Monitoring', 'Resolved'],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
});

const incidentSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  servicesAffected: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
  }],
  status: {
    type: String,
    enum: ['Investigating', 'Identified', 'Monitoring', 'Resolved'],
    default: 'Investigating',
  },
  timeline: [incidentUpdateSchema],
  active: {
    type: Boolean,
    default: true,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Incident', incidentSchema);
