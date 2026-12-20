// backend/controllers/authController.js
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Parent = require('../models/Parent');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendEmail } = require('../utils/emailService');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// ==========================================
// 1. PUBLIC ERP LOGIN (Student, Teacher, Parent)
// ==========================================
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // CRITICAL SECURITY: Block administrators from logging in through public portal
    if (['admin', 'superadmin'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Administrative accounts cannot log in here. Please use the Dedicated Admin Portal.',
      });
    }

    // Role validation for standard users
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This email is not registered as ${role}.`,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account deactivated. Contact admin.',
      });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const token = generateToken(user._id, user.role);

    // Profile Population
    let profileData = null;
    try {
      if (user.role === 'student') {
        profileData = await Student.findOne({ user: user._id })
          .populate('class')
          .populate({
            path: 'parents',
            populate: { path: 'user', select: 'name email' },
          })
          .lean();
      } else if (user.role === 'teacher') {
        profileData = await Teacher.findOne({ user: user._id })
          .populate('classes')
          .lean();
      } else if (user.role === 'parent') {
        profileData = await Parent.findOne({ user: user._id })
          .populate({
            path: 'children',
            populate: { path: 'user class' },
          })
          .lean();
      }
    } catch (profileError) {
      console.error('Profile fetch error:', profileError.message);
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
      profile: profileData,
    });
  } catch (error) {
    console.error('LOGIN ERROR:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 2. DEDICATED ADMIN LOGIN (Admin & Superadmin ONLY)
// ==========================================
// backend/controllers/authController.js -> adminLogin function
const adminLogin = async (req, res) => {
  try {
    const { email, password, gatewayKey } = req.body;
    const expectedGatewayKey = process.env.ADMIN_GATEWAY_KEY || 'MNIT_ADMIN_SECURE_KEY_2025';

    // GHOST SECURITY CHECK: If gateway key is missing or wrong, return fake 404!
    if (gatewayKey !== expectedGatewayKey) {
      return res.status(404).json({
        success: false,
        message: 'Cannot POST /api/auth/admin-login',
      });
    }

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide administrator email and password',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials',
      });
    }

    // STRICT CHECK: Only Admin & SuperAdmin can authenticate here
    if (!['admin', 'superadmin'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: This gateway is strictly reserved for System Administrators.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Admin account deactivated.',
      });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials',
      });
    }

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Administrator verified',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
      profile: null,
    });
  } catch (error) {
    console.error('ADMIN LOGIN ERROR:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Register user
const register = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const user = await User.create({
      name, email,
      password: hashedPassword,
      role: role || 'student',
      phone: phone || '',
    });

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get current user
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    let profileData = null;
    try {
      if (user.role === 'student') {
        profileData = await Student.findOne({ user: user._id }).populate('class parents').lean();
      } else if (user.role === 'teacher') {
        profileData = await Teacher.findOne({ user: user._id }).populate('classes').lean();
      } else if (user.role === 'parent') {
        profileData = await Parent.findOne({ user: user._id }).populate({ path: 'children', populate: { path: 'user class' } }).lean();
      }
    } catch (e) {
      console.error('Profile error:', e.message);
    }
    return res.status(200).json({ success: true, user, profile: profileData });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    const isMatch = bcrypt.compareSync(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    const salt = bcrypt.genSaltSync(10);
    user.password = bcrypt.hashSync(newPassword, salt);
    await user.save();
    return res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No user found with this email' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    await user.save();

    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request - SchoolERP',
        html: `<p>Reset link: <a href="${resetUrl}">${resetUrl}</a></p>`,
      });
      return res.status(200).json({ success: true, message: 'Password reset email sent! Check your inbox.' });
    } catch (emailError) {
      return res.status(200).json({ success: true, message: 'Reset link generated:', resetUrl });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    }

    const salt = bcrypt.genSaltSync(10);
    user.password = bcrypt.hashSync(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password reset successfully!' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const { deleteFile, getPublicIdFromUrl } = require('../config/cloudinary');

const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.profileImage && user.profileImage.includes('cloudinary')) {
      try {
        const publicId = getPublicIdFromUrl(user.profileImage);
        if (publicId) await deleteFile(publicId);
      } catch (e) {
        console.log('Old image delete error:', e.message);
      }
    }

    user.profileImage = req.file.path;
    await user.save();

    return res.status(200).json({ success: true, message: 'Profile photo updated!', profileImage: req.file.path });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register, login, adminLogin, getMe, changePassword,
  forgotPassword, resetPassword,
  uploadProfilePhoto, updateProfile,
};