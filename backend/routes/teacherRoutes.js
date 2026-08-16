const express = require('express');
const router = express.Router();
const {
  createTeacher, getAllTeachers, getTeacher,
  updateTeacher, deleteTeacher,
} = require('../controllers/teacherController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router
  .route('/')
  .get(protect, getAllTeachers)
  .post(protect, authorize('admin', 'superadmin'), createTeacher);

router
  .route('/:id')
  .get(protect, getTeacher)
  .put(protect, authorize('admin', 'superadmin'), updateTeacher)
  .delete(protect, authorize('admin', 'superadmin'), deleteTeacher);

module.exports = router;