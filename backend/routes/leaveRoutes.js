const express = require('express');
const router = express.Router();
const { applyLeave, getMyLeaves, getAllLeaves, updateLeaveStatus } = require('../controllers/leaveController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.post('/', protect, applyLeave);
router.get('/my-leaves', protect, getMyLeaves);
router.get('/', protect, authorize('admin', 'superadmin'), getAllLeaves);
router.put('/:id/status', protect, authorize('admin', 'superadmin'), updateLeaveStatus);

module.exports = router;