const mongoose = require('mongoose');

const transportSchema = new mongoose.Schema(
  {
    busNumber: { type: String, required: true, unique: true },
    routeName: { type: String, required: true },
    driverName: { type: String, required: true },
    driverPhone: { type: String, required: true },
    driverLicense: String,
    capacity: { type: Number, default: 40 },
    stops: [
      {
        stopName: String,
        arrivalTime: String,
        departureTime: String,
      },
    ],
    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    monthlyFee: { type: Number, default: 0 },
    startTime: String,
    endTime: String,
    status: {
      type: String,
      enum: ['active', 'maintenance', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transport', transportSchema);