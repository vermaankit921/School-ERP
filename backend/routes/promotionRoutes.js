const express = require('express');
const router = express.Router();
const {
  getPromotionPreview,
  promoteStudents,
  getAcademicHistory,
} = require('../controllers/promotionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/preview', protect, authorize('admin', 'superadmin'), getPromotionPreview);
router.post('/promote', protect, authorize('admin', 'superadmin'), promoteStudents);
router.get('/history/:id', protect, getAcademicHistory);

module.exports = router;