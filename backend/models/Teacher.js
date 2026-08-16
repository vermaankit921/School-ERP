const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
    },
    subjects: [
      {
        type: String,
      },
    ],
    classes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
      },
    ],
    qualification: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      default: 0,
    },
    dateOfJoining: {
      type: Date,
      default: Date.now,
    },
    salary: {
      type: Number,
    },
    isClassTeacher: {
      type: Boolean,
      default: false,
    },
    classTeacherOf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Teacher', teacherSchema);