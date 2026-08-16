const express = require('express');
const router = express.Router();
const Class = require('../models/Class');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Get all classes
router.get('/', protect, async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('classTeacher')
      .populate('subjects.teacher');
    res.json({ success: true, data: classes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create class
router.post('/', protect, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const newClass = await Class.create(req.body);
    res.status(201).json({ success: true, data: newClass });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;