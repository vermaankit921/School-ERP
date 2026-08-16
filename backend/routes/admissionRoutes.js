const express = require('express');
const router = express.Router();
const {
  submitApplication,
  getAllAdmissions,
  getAdmission,
  checkStatus,
  updateStatus,
  convertToStudent,
  deleteAdmission,
} = require('../controllers/admissionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Public routes (no auth required)
router.post('/apply', submitApplication);
router.post('/check-status', checkStatus);

// Admin routes
router.get('/', protect, authorize('admin', 'superadmin'), getAllAdmissions);
router.get('/:id', protect, authorize('admin', 'superadmin'), getAdmission);
router.put('/:id/status', protect, authorize('admin', 'superadmin'), updateStatus);
router.post('/:id/convert', protect, authorize('admin', 'superadmin'), convertToStudent);
router.delete('/:id', protect, authorize('admin', 'superadmin'), deleteAdmission);

module.exports = router;