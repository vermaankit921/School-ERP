const express = require('express');
const router = express.Router();
const { getAllLogs, getMyActivity, deleteOldLogs } = require('../controllers/activityLogController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/my-activity', protect, getMyActivity);
router.get('/', protect, authorize('admin', 'superadmin'), getAllLogs);
router.delete('/old', protect, authorize('superadmin'), deleteOldLogs);

module.exports = router;