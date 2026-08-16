const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true, // e.g., "Created student", "Updated fee"
    },
    module: {
      type: String,
      enum: ['student', 'teacher', 'parent', 'class', 'fee', 'attendance', 'exam', 'notice', 'library', 'transport', 'salary', 'auth', 'other'],
      required: true,
    },
    description: String,
    ipAddress: String,
    userAgent: String,
    targetId: mongoose.Schema.Types.ObjectId, // ID of the affected resource
    targetType: String, // Type of resource
  },
  { timestamps: true }
);

activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ module: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);