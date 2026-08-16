const express = require('express');
const router = express.Router();
const {
  createHoliday,
  getAllHolidays,
  getUpcomingHolidays,
  updateHoliday,
  deleteHoliday,
  getCalendarData,
} = require('../controllers/holidayController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/upcoming', protect, getUpcomingHolidays);
router.get('/calendar', protect, getCalendarData);

router
  .route('/')
  .get(protect, getAllHolidays)
  .post(protect, authorize('admin', 'superadmin'), createHoliday);

router
  .route('/:id')
  .put(protect, authorize('admin', 'superadmin'), updateHoliday)
  .delete(protect, authorize('admin', 'superadmin'), deleteHoliday);

module.exports = router;