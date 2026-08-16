const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: true,
    },
    marksObtained: {
      type: Number,
      required: true,
    },
    totalMarks: {
      type: Number,
      required: true,
    },
    grade: {
      type: String,
      default: '',
    },
    percentage: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['pass', 'fail', 'absent'],
      default: 'pass',
    },
    remarks: {
      type: String,
      default: '',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Calculate grade and percentage before saving
resultSchema.pre('save', function (next) {
  this.percentage = ((this.marksObtained / this.totalMarks) * 100).toFixed(2);
  
  const p = parseFloat(this.percentage);
  if (p >= 90) this.grade = 'A+';
  else if (p >= 80) this.grade = 'A';
  else if (p >= 70) this.grade = 'B+';
  else if (p >= 60) this.grade = 'B';
  else if (p >= 50) this.grade = 'C+';
  else if (p >= 40) this.grade = 'C';
  else if (p >= 35) this.grade = 'D';
  else this.grade = 'F';

  this.status = p >= 35 ? 'pass' : 'fail';
  next();
});

// Prevent duplicate results for same student & exam
resultSchema.index({ student: 1, exam: 1 }, { unique: true });

module.exports = mongoose.model('Result', resultSchema);