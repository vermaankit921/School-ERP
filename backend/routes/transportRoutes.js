const express = require('express');
const router = express.Router();
const { createBus, getAllBuses, updateBus, deleteBus, assignStudent, removeStudent } = require('../controllers/transportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.post('/:id/assign', protect, authorize('admin', 'superadmin'), assignStudent);
router.post('/:id/remove', protect, authorize('admin', 'superadmin'), removeStudent);

router
  .route('/')
  .get(protect, getAllBuses)
  .post(protect, authorize('admin', 'superadmin'), createBus);

router
  .route('/:id')
  .put(protect, authorize('admin', 'superadmin'), updateBus)
  .delete(protect, authorize('admin', 'superadmin'), deleteBus);

module.exports = router;