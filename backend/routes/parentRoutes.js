const express = require('express');
const router = express.Router();
const {
  createParent,
  getAllParents,
  getParent,
  updateParent,
  deleteParent,
  getMyChildren,
  getMyChild,
  linkChild,
  unlinkChild,
} = require('../controllers/parentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Parent-specific routes (parent can only view their own data)
router.get('/my-children', protect, authorize('parent'), getMyChildren);
router.get('/my-child/:childId', protect, authorize('parent'), getMyChild);

// Admin-only link/unlink children
router.post('/:id/link-child', protect, authorize('admin', 'superadmin'), linkChild);
router.post('/:id/unlink-child', protect, authorize('admin', 'superadmin'), unlinkChild);

// Admin CRUD routes
router
  .route('/')
  .get(protect, authorize('admin', 'superadmin'), getAllParents)
  .post(protect, authorize('admin', 'superadmin'), createParent);

router
  .route('/:id')
  .get(protect, getParent)
  .put(protect, authorize('admin', 'superadmin'), updateParent)
  .delete(protect, authorize('admin', 'superadmin'), deleteParent);

module.exports = router;