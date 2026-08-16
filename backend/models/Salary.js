const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    month: { type: String, required: true }, // "January 2025"
    year: { type: Number, required: true },
    
    // Earnings
    basicSalary: { type: Number, required: true },
    hra: { type: Number, default: 0 },
    transportAllowance: { type: Number, default: 0 },
    medicalAllowance: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    
    // Deductions
    pf: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    leaveDeduction: { type: Number, default: 0 },
    otherDeductions: { type: Number, default: 0 },
    
    // Calculations
    grossSalary: { type: Number, default: 0 },
    totalDeductions: { type: Number, default: 0 },
    netSalary: { type: Number, default: 0 },
    
    // Payment Info
    status: {
      type: String,
      enum: ['pending', 'paid', 'processing'],
      default: 'pending',
    },
    paidDate: Date,
    paymentMethod: String,
    transactionId: String,
    notes: String,
    
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

salarySchema.pre('save', function (next) {
  this.grossSalary = this.basicSalary + this.hra + this.transportAllowance + 
                     this.medicalAllowance + this.bonus;
  this.totalDeductions = this.pf + this.tax + this.leaveDeduction + this.otherDeductions;
  this.netSalary = this.grossSalary - this.totalDeductions;
  next();
});

salarySchema.index({ teacher: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Salary', salarySchema);