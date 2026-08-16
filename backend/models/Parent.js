const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    occupation: {
      type: String,
      default: '',
    },
    relation: {
      type: String,
      enum: ['father', 'mother', 'guardian'],
      required: true,
    },
    children: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    annualIncome: {
      type: Number,
      default: 0,
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    emergencyContact: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Parent', parentSchema);