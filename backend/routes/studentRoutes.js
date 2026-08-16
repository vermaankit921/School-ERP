const express = require('express');
const router = express.Router();
const {
  createStudent,
  getAllStudents,
  getStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router
  .route('/')
  .get(protect, authorize('admin', 'superadmin', 'teacher'), getAllStudents)
  .post(protect, authorize('admin', 'superadmin'), createStudent);

router
  .route('/:id')
  .get(protect, getStudent)
  .put(protect, authorize('admin', 'superadmin'), updateStudent)
  .delete(protect, authorize('admin', 'superadmin'), deleteStudent);

module.exports = router;