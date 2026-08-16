const express = require('express');
const router = express.Router();
const {
  importStudents,
  importTeachers,
  importParents,
  downloadTemplate,
  exportData,
} = require('../controllers/bulkImportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { excelUpload } = require('../middleware/upload');

router.post('/students', protect, authorize('admin', 'superadmin'), 
  excelUpload.single('file'), importStudents);

router.post('/teachers', protect, authorize('admin', 'superadmin'),
  excelUpload.single('file'), importTeachers);

router.post('/parents', protect, authorize('admin', 'superadmin'),
  excelUpload.single('file'), importParents);

router.get('/template/:type', protect, authorize('admin', 'superadmin'), downloadTemplate);
router.get('/export/:type', protect, authorize('admin', 'superadmin'), exportData);

module.exports = router;