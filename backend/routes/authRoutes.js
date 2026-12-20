const express = require('express');
const router = express.Router();
const {
  register, 
  login, 
  adminLogin, // <-- Yahan add kar diya
  getMe, 
  changePassword,
  forgotPassword, 
  resetPassword,
  uploadProfilePhoto, 
  updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { imageUpload } = require('../middleware/upload');

router.post('/register', register);
router.post('/login', login);
router.post('/admin-login', adminLogin); // Admin Dedicated Route
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);
router.put('/update-profile', protect, updateProfile);
router.post('/upload-photo', protect, imageUpload.single('photo'), uploadProfilePhoto);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;