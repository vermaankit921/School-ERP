const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    enrollmentNumber: {
      type: String,
      required: true,
      unique: true,
    },

    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
    },

    section: {
      type: String,
    },

    rollNumber: {
      type: Number,
    },

    dateOfBirth: {
      type: Date,
      required: true,
    },

    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true,
    },

    bloodGroup: {
      type: String,
      default: '',
    },

    admissionDate: {
      type: Date,
      default: Date.now,
    },

    parents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Parent',
      },
    ],

    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },

    // ================= ACADEMIC HISTORY =================

    academicHistory: [

      {

        academicYear: String,

        class: {

          type:
            mongoose.Schema.Types.ObjectId,

          ref: 'Class',

        },

        section: String,

        rollNumber: Number,

        finalPercentage: Number,

        finalGrade: String,

        result: {

          type: String,

          enum: [

            'pass',

            'fail',

            'promoted',

            'not_promoted',

          ],

        },

        promotedOn: Date,

      },

    ],

    currentAcademicYear: {

      type: String,

      default: '2024-2025',

    },

    // ================= STATUS =================

    isActive: {
      type: Boolean,
      default: true,
    },

  },

  { timestamps: true }
);

module.exports = mongoose.model(
  'Student',
  studentSchema
);