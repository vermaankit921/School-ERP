const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['general', 'urgent', 'event', 'holiday', 'exam', 'fee'],
      default: 'general',
    },
    targetAudience: {
      type: [String],
      enum: ['all', 'student', 'teacher', 'parent', 'admin'],
      default: ['all'],
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    expiresAt: {
      type: Date,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    attachments: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notice', noticeSchema);