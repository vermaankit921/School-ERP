const express = require('express');
const router = express.Router();
const { createOrUpdate, getClassTimetable, getMyTimetable } = require('../controllers/timetableController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/my-timetable', protect, getMyTimetable);
router.get('/class/:classId', protect, getClassTimetable);
router.post('/', protect, authorize('admin', 'superadmin'), createOrUpdate);

module.exports = router;