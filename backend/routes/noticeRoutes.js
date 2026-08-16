const express = require('express');
const router = express.Router();
const { createNotice, getAllNotices, deleteNotice } = require('../controllers/noticeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', protect, getAllNotices);
router.post('/', protect, authorize('admin', 'superadmin', 'teacher'), createNotice);
router.delete('/:id', protect, authorize('admin', 'superadmin'), deleteNotice);

module.exports = router;