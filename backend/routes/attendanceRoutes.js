const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getClassAttendance,
  getStudentAttendance,
  getMyAttendance,
  getAttendanceReport,
  getDailyStats,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Only TEACHER can mark attendance
router.post('/', protect, authorize('teacher'), markAttendance);

// Admin, Teacher can view class attendance
router.get('/class/:classId', protect, authorize('teacher', 'admin', 'superadmin'), getClassAttendance);

// Get daily stats (for pie chart)
router.get('/daily-stats/:classId', protect, authorize('teacher', 'admin', 'superadmin'), getDailyStats);

// Get full attendance report for a class
router.get('/report/:classId', protect, authorize('teacher', 'admin', 'superadmin'), getAttendanceReport);

// Student attendance details
router.get('/student/:studentId', protect, getStudentAttendance);
router.get('/my-attendance', protect, getMyAttendance);

module.exports = router;