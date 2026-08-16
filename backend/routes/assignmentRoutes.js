const express = require('express');
const router = express.Router();
const {
  createAssignment,
  getAllAssignments,
  getAssignment,
  getMyAssignments,
  submitAssignment,
  gradeSubmission,
  deleteAssignment,
} = require('../controllers/assignmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/my-assignments', protect, getMyAssignments);
router.post('/:id/submit', protect, authorize('student'), submitAssignment);
router.post('/:id/grade', protect, authorize('teacher', 'admin', 'superadmin'), gradeSubmission);

router
  .route('/')
  .get(protect, getAllAssignments)
  .post(protect, authorize('teacher', 'admin', 'superadmin'), createAssignment);

router
  .route('/:id')
  .get(protect, getAssignment)
  .delete(protect, authorize('teacher', 'admin', 'superadmin'), deleteAssignment);

module.exports = router;