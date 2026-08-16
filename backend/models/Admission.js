const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema(
  {
    // Application Number
    applicationNumber: {
      type: String,
      unique: true,
      required: true,
    },

    // Student Information
    studentName: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true,
    },
    bloodGroup: String,
    nationality: { type: String, default: 'Indian' },
    religion: String,
    category: String, // General, OBC, SC, ST
    
    // Previous Education
    previousSchool: String,
    previousClass: String,
    previousPercentage: Number,
    
    // Class Applied For
    appliedClass: { type: String, required: true },
    appliedSection: String,
    academicYear: { type: String, default: '2024-2025' },

    // Contact Information
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },

    // Parent/Guardian Information
    fatherName: { type: String, required: true },
    fatherOccupation: String,
    fatherPhone: String,
    fatherEmail: String,
    
    motherName: { type: String, required: true },
    motherOccupation: String,
    motherPhone: String,
    motherEmail: String,
    
    guardianName: String,
    guardianRelation: String,
    guardianPhone: String,

    // Documents (URLs to uploaded files)
    documents: {
      birthCertificate: String,
      previousSchoolMarks: String,
      transferCertificate: String,
      aadharCard: String,
      photo: String,
      addressProof: String,
    },

    // Application Status
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected', 'waitlisted'],
      default: 'pending',
    },
    
    // Review
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    reviewNotes: String,
    rejectionReason: String,

    // Fee
    admissionFeePaid: { type: Boolean, default: false },
    admissionFeeAmount: { type: Number, default: 0 },
    paymentDate: Date,
    
    // Created Student (after approval)
    createdStudent: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    
    // Source
    source: {
      type: String,
      enum: ['online', 'walk_in', 'referral', 'advertisement'],
      default: 'online',
    },
  },
  { timestamps: true }
);

// Generate application number before saving
admissionSchema.pre('validate', function (next) {
  if (!this.applicationNumber) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.applicationNumber = `ADM${new Date().getFullYear()}${timestamp}${random}`;
  }
  next();
});

module.exports = mongoose.model('Admission', admissionSchema);