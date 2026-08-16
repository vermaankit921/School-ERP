const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, unique: true, sparse: true },
    category: { type: String, default: 'General' },
    publisher: String,
    publishedYear: Number,
    totalCopies: { type: Number, default: 1 },
    availableCopies: { type: Number, default: 1 },
    shelfLocation: String,
    description: String,
    coverImage: String,
    issuedTo: [
      {
        student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
        issuedDate: Date,
        dueDate: Date,
        returnedDate: Date,
        fine: { type: Number, default: 0 },
        status: { type: String, enum: ['issued', 'returned', 'overdue'], default: 'issued' },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);