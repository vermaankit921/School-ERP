const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Parent = require('../models/Parent');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendEmail, templates } = require('../utils/emailService');


const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register user
const register = async (req, res) => {
  try {
    console.log('Register request:', req.body);
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists',
      });
    }

    const salt = bcrypt.genSaltSync(10);
const hashedPassword = bcrypt.hashSync(password, salt);

const user = await User.create({
  name, email, 
  password: hashedPassword,  // ← Hashed
  role: role || 'student',
  phone: phone || '',
});

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id, name: user.name,
        email: user.email, role: user.role,
      },
    });
  } catch (error) {
    console.error('Register Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user (FIXED VERSION)
const login = async (req, res) => {
  try {
    console.log('==== LOGIN ATTEMPT ====');
    console.log('Email:', req.body.email, '| Role requested:', req.body.role);

    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    const user = await User.findOne({ email });
    console.log('User found:', user ? `YES (Role: ${user.role})` : 'NO');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Role validation
    if (role && role !== 'admin') {
      // For student, teacher, parent - role must match exactly
      if (user.role !== role) {
        return res.status(403).json({
          success: false,
          message: `This email is not registered as ${role}.`,
        });
      }
    } else if (role === 'admin') {
      // For admin login, accept both admin and superadmin
      if (!['admin', 'superadmin'].includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: 'You do not have admin access',
        });
      }
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account deactivated. Contact admin.',
      });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    console.log('Password match:', isMatch);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const token = generateToken(user._id, user.role);

    // Get profile data - WRAPPED IN TRY-CATCH TO PREVENT CRASH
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
        console.log('Student profile loaded:', profileData ? 'YES' : 'NO');
      } else if (user.role === 'teacher') {
        profileData = await Teacher.findOne({ user: user._id })
          .populate('classes')
          .lean();
        console.log('Teacher profile loaded:', profileData ? 'YES' : 'NO');
      } else if (user.role === 'parent') {
        profileData = await Parent.findOne({ user: user._id })
          .populate({
            path: 'children',
            populate: { path: 'user class' },
          })
          .lean();
        console.log('Parent profile loaded:', profileData ? 'YES' : 'NO');
      }
    } catch (profileError) {
      console.error('Profile fetch error (non-blocking):', profileError.message);
      // Don't fail login if profile fetch fails
    }

    console.log('✅ Login successful for:', email);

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
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get current user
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
        profileData = await Parent.findOne({ user: user._id })
          .populate({ path: 'children', populate: { path: 'user class' } }).lean();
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
      return res.status(404).json({
        success: false,
        message: 'No user found with this email',
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save();

    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    // Send email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request - SchoolERP',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); padding: 30px; text-align: center; color: white;">
              <h1>🔐 Password Reset Request</h1>
            </div>
            <div style="padding: 30px; background: #f9fafb;">
              <h2>Hello, ${user.name}!</h2>
              <p>You requested to reset your password. Click the button below:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px;">
                  Reset Password
                </a>
              </div>
              <p style="color: #6b7280; font-size: 14px;">This link expires in 30 minutes.</p>
              <p style="color: #6b7280; font-size: 14px;">If you didn't request this, please ignore this email.</p>
            </div>
          </div>
        `,
      });

      return res.status(200).json({
        success: true,
        message: 'Password reset email sent! Check your inbox.',
      });
    } catch (emailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      
      // For development - return the reset URL
      return res.status(200).json({
        success: true,
        message: 'Email service not configured. Use this link to reset:',
        resetUrl,
      });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset Password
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
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token',
      });
    }

    // Hash new password
    const salt = bcrypt.genSaltSync(10);
    user.password = bcrypt.hashSync(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now login.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const path = require('path');
const fs = require('fs');

// @desc    Upload profile photo
const { deleteFile, getPublicIdFromUrl } = require('../config/cloudinary');

// @desc    Upload profile photo (Now using Cloudinary)
const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete old profile photo from Cloudinary
    if (user.profileImage && user.profileImage.includes('cloudinary')) {
      try {
        const publicId = getPublicIdFromUrl(user.profileImage);
        if (publicId) {
          await deleteFile(publicId);
        }
      } catch (e) {
        console.log('Old image delete error:', e.message);
      }
    }

    // Save new Cloudinary URL
    user.profileImage = req.file.path; // Cloudinary returns full URL
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile photo updated!',
      profileImage: req.file.path,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update profile info
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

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
  register, login, getMe, changePassword,
  forgotPassword, resetPassword,
  uploadProfilePhoto, updateProfile,
};