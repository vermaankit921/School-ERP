const Admission = require('../models/Admission');
const Student = require('../models/Student');
const User = require('../models/User');
const Class = require('../models/Class');
const bcrypt = require('bcryptjs');
const { sendEmail } = require('../utils/emailService');

// @desc    Submit new admission application (Public)
const submitApplication = async (req, res) => {
  try {
    const admission = await Admission.create(req.body);

    // Send confirmation email
    sendEmail({
      to: admission.email,
      subject: `Admission Application Received - ${admission.applicationNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #3b82f6; padding: 20px; text-align: center; color: white;">
            <h1>✅ Application Received</h1>
          </div>
          <div style="padding: 20px;">
            <h2>Dear ${admission.fatherName},</h2>
            <p>We have received the admission application for <strong>${admission.studentName}</strong>.</p>
            
            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Application Number:</strong> ${admission.applicationNumber}</p>
              <p><strong>Applied Class:</strong> ${admission.appliedClass}</p>
              <p><strong>Status:</strong> Under Review</p>
            </div>

            <p>You will receive an update once the application is reviewed.</p>
            <p>Please save the application number for future reference.</p>
            
            <p>Thank you!</p>
            <p><strong>School Administration</strong></p>
          </div>
        </div>
      `,
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: `Application submitted successfully! Your application number is ${admission.applicationNumber}`,
      data: admission,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all admissions (Admin)
const getAllAdmissions = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    
    if (status) query.status = status;
    
    let admissions = await Admission.find(query)
      .populate('reviewedBy', 'name')
      .populate('createdStudent')
      .sort({ createdAt: -1 });

    if (search) {
      const searchLower = search.toLowerCase();
      admissions = admissions.filter(a =>
        a.studentName?.toLowerCase().includes(searchLower) ||
        a.applicationNumber?.toLowerCase().includes(searchLower) ||
        a.email?.toLowerCase().includes(searchLower) ||
        a.phone?.includes(search)
      );
    }

    // Stats
    const stats = {
      total: admissions.length,
      pending: admissions.filter(a => a.status === 'pending').length,
      approved: admissions.filter(a => a.status === 'approved').length,
      rejected: admissions.filter(a => a.status === 'rejected').length,
      underReview: admissions.filter(a => a.status === 'under_review').length,
    };

    return res.status(200).json({
      success: true,
      count: admissions.length,
      stats,
      data: admissions,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single admission
const getAdmission = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate('reviewedBy', 'name email')
      .populate('createdStudent');
    
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    
    return res.status(200).json({ success: true, data: admission });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Check application status (Public)
const checkStatus = async (req, res) => {
  try {
    const { applicationNumber, email } = req.body;
    
    const admission = await Admission.findOne({
      applicationNumber,
      email,
    });
    
    if (!admission) {
      return res.status(404).json({
        success: false,
        message: 'No application found with this number and email',
      });
    }
    
    return res.status(200).json({
      success: true,
      data: {
        applicationNumber: admission.applicationNumber,
        studentName: admission.studentName,
        appliedClass: admission.appliedClass,
        status: admission.status,
        submittedDate: admission.createdAt,
        reviewedDate: admission.reviewedAt,
        rejectionReason: admission.rejectionReason,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update application status
const updateStatus = async (req, res) => {
  try {
    const { status, reviewNotes, rejectionReason } = req.body;
    
    const admission = await Admission.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewNotes,
        rejectionReason,
        reviewedBy: req.user.id,
        reviewedAt: new Date(),
      },
      { new: true }
    );

    if (!admission) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Send email notification
    let subject = '';
    let htmlContent = '';
    
    if (status === 'approved') {
      subject = `🎉 Admission Approved - ${admission.applicationNumber}`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #22c55e; padding: 20px; text-align: center; color: white;">
            <h1>🎉 Congratulations!</h1>
          </div>
          <div style="padding: 20px;">
            <h2>Dear ${admission.fatherName},</h2>
            <p>We are pleased to inform you that the admission application for <strong>${admission.studentName}</strong> has been <strong style="color: #22c55e;">APPROVED</strong>!</p>
            
            <div style="background: #d1fae5; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Application:</strong> ${admission.applicationNumber}</p>
              <p><strong>Class:</strong> ${admission.appliedClass}</p>
              <p><strong>Status:</strong> APPROVED ✅</p>
            </div>

            <p><strong>Next Steps:</strong></p>
            <ol>
              <li>Visit school office for document verification</li>
              <li>Pay admission fee</li>
              <li>Submit original documents</li>
              <li>Collect ID card and uniform</li>
            </ol>

            <p>Welcome to our school family!</p>
          </div>
        </div>
      `;
    } else if (status === 'rejected') {
      subject = `Admission Application Update - ${admission.applicationNumber}`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #ef4444; padding: 20px; text-align: center; color: white;">
            <h1>Application Update</h1>
          </div>
          <div style="padding: 20px;">
            <h2>Dear ${admission.fatherName},</h2>
            <p>After careful consideration, we regret to inform you that the admission application for <strong>${admission.studentName}</strong> has not been approved at this time.</p>
            
            <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Application:</strong> ${admission.applicationNumber}</p>
              <p><strong>Reason:</strong> ${rejectionReason || 'Not specified'}</p>
            </div>

            <p>You may reapply in the next academic session.</p>
            <p>Thank you for your interest in our school.</p>
          </div>
        </div>
      `;
    }

    if (subject) {
      sendEmail({ to: admission.email, subject, html: htmlContent }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: `Application ${status}`,
      data: admission,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Convert approved admission to student
const convertToStudent = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id);
    
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }

    if (admission.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Application must be approved first' });
    }

    if (admission.createdStudent) {
      return res.status(400).json({ success: false, message: 'Student already created for this admission' });
    }

    // Find class
    const classObj = await Class.findOne({
      name: admission.appliedClass,
      section: admission.appliedSection || 'A',
    });

    if (!classObj) {
      return res.status(400).json({
        success: false,
        message: `Class ${admission.appliedClass}-${admission.appliedSection || 'A'} not found. Create it first.`,
      });
    }

    // Generate enrollment number
    const enrollmentNumber = `STU${Date.now().toString().slice(-6)}`;
    
    // Create user account
    const password = `student${Date.now().toString().slice(-4)}`;
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const user = await User.create({
      name: admission.studentName,
      email: admission.email,
      password: hashedPassword,
      phone: admission.phone,
      role: 'student',
    });

    // Get next roll number
    const studentsInClass = await Student.find({ class: classObj._id });
    const nextRollNumber = studentsInClass.length + 1;

    // Create student
    const student = await Student.create({
      user: user._id,
      enrollmentNumber,
      class: classObj._id,
      section: admission.appliedSection || 'A',
      rollNumber: nextRollNumber,
      dateOfBirth: admission.dateOfBirth,
      gender: admission.gender,
      bloodGroup: admission.bloodGroup,
      address: admission.address,
    });

    // Update admission with created student
    admission.createdStudent = student._id;
    await admission.save();

    // Send credentials email
    sendEmail({
      to: admission.email,
      subject: `Welcome! Your Student Account is Ready`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #3b82f6; padding: 20px; text-align: center; color: white;">
            <h1>🎓 Welcome to School!</h1>
          </div>
          <div style="padding: 20px;">
            <h2>Dear ${admission.fatherName},</h2>
            <p>Student account has been created for <strong>${admission.studentName}</strong>.</p>
            
            <div style="background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0;">🔑 Login Credentials</h3>
              <p><strong>Email:</strong> ${admission.email}</p>
              <p><strong>Password:</strong> ${password}</p>
              <p><strong>Enrollment No:</strong> ${enrollmentNumber}</p>
              <p><strong>Class:</strong> ${admission.appliedClass}-${admission.appliedSection || 'A'}</p>
              <p><strong>Roll Number:</strong> ${nextRollNumber}</p>
              <p style="color: red;"><strong>⚠️ Please change password after first login</strong></p>
            </div>

            <p>You can now login at: <a href="http://localhost:5173/login">http://localhost:5173/login</a></p>
          </div>
        </div>
      `,
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: 'Student account created successfully!',
      data: {
        student,
        loginCredentials: {
          email: admission.email,
          password,
          enrollmentNumber,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete admission
const deleteAdmission = async (req, res) => {
  try {
    await Admission.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Application deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  submitApplication,
  getAllAdmissions,
  getAdmission,
  checkStatus,
  updateStatus,
  convertToStudent,
  deleteAdmission,
};