const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema(
  {
    appliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userRole: { type: String, enum: ['student', 'teacher'], required: true },
    leaveType: {
      type: String,
      enum: ['sick', 'casual', 'emergency', 'vacation', 'other'],
      default: 'casual',
    },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedDate: Date,
    rejectionReason: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Leave', leaveSchema);