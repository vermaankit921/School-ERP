const express = require('express');
const router = express.Router();
const {
  createFee, createBulkFee, getAllFees, getStudentFees,
  getMyFees, getChildrenFees, updateFee, deleteFee,
} = require('../controllers/feeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/my-fees', protect, getMyFees);
router.get('/children-fees', protect, getChildrenFees);
router.post('/bulk', protect, authorize('admin', 'superadmin'), createBulkFee);
router.get('/student/:studentId', protect, getStudentFees);

router
  .route('/')
  .get(protect, authorize('admin', 'superadmin'), getAllFees)
  .post(protect, authorize('admin', 'superadmin'), createFee);

router
  .route('/:id')
  .put(protect, updateFee)
  .delete(protect, authorize('admin', 'superadmin'), deleteFee);

module.exports = router;