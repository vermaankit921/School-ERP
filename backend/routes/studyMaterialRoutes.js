const express = require('express');
const router = express.Router();
const {
  uploadMaterial,
  getAllMaterials,
  getMyMaterials,
  downloadMaterial,
  updateMaterial,
  deleteMaterial,
} = require('../controllers/studyMaterialController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { documentUpload } = require('../middleware/upload');

router.get('/my-materials', protect, getMyMaterials);
router.get('/:id/download', protect, downloadMaterial);

router
  .route('/')
  .get(protect, getAllMaterials)
  .post(protect, authorize('teacher', 'admin', 'superadmin'), 
    documentUpload.single('file'), uploadMaterial);

router
  .route('/:id')
  .put(protect, authorize('teacher', 'admin', 'superadmin'), updateMaterial)
  .delete(protect, authorize('teacher', 'admin', 'superadmin'), deleteMaterial);

module.exports = router;