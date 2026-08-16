const mongoose = require('mongoose');

const classSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    classTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
    },
    subjects: [
      {
        name: String,
        teacher: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Teacher',
        },
      },
    ],
    academicYear: {
      type: String,
      required: true,
    },
    maxStudents: {
      type: Number,
      default: 40,
    },
    room: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Class', classSchema);