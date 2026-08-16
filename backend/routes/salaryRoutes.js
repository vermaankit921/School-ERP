const express = require('express');
const router = express.Router();
const { createSalary, getAllSalaries, getMySalary, updateSalary, deleteSalary } = require('../controllers/salaryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/my-salary', protect, getMySalary);

router
  .route('/')
  .get(protect, authorize('admin', 'superadmin'), getAllSalaries)
  .post(protect, authorize('admin', 'superadmin'), createSalary);

router
  .route('/:id')
  .put(protect, authorize('admin', 'superadmin'), updateSalary)
  .delete(protect, authorize('admin', 'superadmin'), deleteSalary);

module.exports = router;