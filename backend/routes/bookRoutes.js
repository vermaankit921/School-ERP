const express = require('express');
const router = express.Router();
const { createBook, getAllBooks, issueBook, returnBook, getMyBooks, deleteBook } = require('../controllers/bookController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/my-books', protect, getMyBooks);
router.post('/:id/issue', protect, authorize('admin', 'superadmin'), issueBook);
router.post('/:id/return', protect, authorize('admin', 'superadmin'), returnBook);

router
  .route('/')
  .get(protect, getAllBooks)
  .post(protect, authorize('admin', 'superadmin'), createBook);

router.delete('/:id', protect, authorize('admin', 'superadmin'), deleteBook);

module.exports = router;