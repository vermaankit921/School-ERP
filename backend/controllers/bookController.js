const Book = require('../models/Book');
const Student = require('../models/Student');

const createBook = async (req, res) => {
  try {
    const book = await Book.create({
      ...req.body,
      availableCopies: req.body.totalCopies,
    });
    return res.status(201).json({ success: true, data: book });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: books.length, data: books });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const issueBook = async (req, res) => {
  try {
    const { studentId, dueDate } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    if (book.availableCopies <= 0) {
      return res.status(400).json({ success: false, message: 'No copies available' });
    }

    book.issuedTo.push({
      student: studentId,
      issuedDate: new Date(),
      dueDate: new Date(dueDate),
      status: 'issued',
    });
    book.availableCopies -= 1;
    await book.save();

    return res.status(200).json({ success: true, message: 'Book issued', data: book });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const returnBook = async (req, res) => {
  try {
    const { studentId } = req.body;
    const book = await Book.findById(req.params.id);

    const issue = book.issuedTo.find(
      i => i.student.toString() === studentId && i.status === 'issued'
    );

    if (!issue) return res.status(404).json({ success: false, message: 'Issue record not found' });

    issue.returnedDate = new Date();
    issue.status = 'returned';
    
    // Calculate fine if overdue
    const today = new Date();
    if (today > issue.dueDate) {
      const days = Math.ceil((today - issue.dueDate) / (1000 * 60 * 60 * 24));
      issue.fine = days * 5; // ₹5 per day
    }

    book.availableCopies += 1;
    await book.save();

    return res.status(200).json({ success: true, message: 'Book returned', data: book });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMyBooks = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const books = await Book.find({ 'issuedTo.student': student._id });
    const myIssues = books.map(book => {
      const issue = book.issuedTo.find(i => i.student.toString() === student._id.toString());
      return {
        bookId: book._id,
        title: book.title,
        author: book.author,
        ...issue.toObject(),
      };
    });

    return res.status(200).json({ success: true, data: myIssues });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteBook = async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Book deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createBook, getAllBooks, issueBook, returnBook, getMyBooks, deleteBook };