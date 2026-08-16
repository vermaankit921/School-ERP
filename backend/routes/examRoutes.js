const express = require('express');
const router = express.Router();
const {
  createExam,
  getAllExams,
  getExam,
  updateExam,
  deleteExam,
  uploadMarks,
  getMyResults,
  getStudentResults,
} = require('../controllers/examController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/my-results', protect, getMyResults);
router.get('/student/:studentId', protect, getStudentResults);
router.post('/upload-marks', protect, authorize('teacher', 'admin', 'superadmin'), uploadMarks);

router
  .route('/')
  .get(protect, getAllExams)
  .post(protect, authorize('teacher', 'admin', 'superadmin'), createExam);

router
  .route('/:id')
  .get(protect, getExam)
  .put(protect, authorize('teacher', 'admin', 'superadmin'), updateExam)
  .delete(protect, authorize('admin', 'superadmin'), deleteExam);

module.exports = router;