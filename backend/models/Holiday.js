const mongoose = require('mongoose');

const holidaySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    type: {
      type: String,
      enum: ['national', 'religious', 'school', 'optional', 'vacation'],
      default: 'school',
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isRecurring: { type: Boolean, default: false },
    affectedRoles: {
      type: [String],
      enum: ['all', 'student', 'teacher', 'parent', 'admin'],
      default: ['all'],
    },
    color: { type: String, default: '#3b82f6' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    academicYear: { type: String, default: '2024-2025' },
  },
  { timestamps: true }
);

holidaySchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model('Holiday', holidaySchema);