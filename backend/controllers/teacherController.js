const Teacher = require('../models/Teacher');

const User = require('../models/User');

const bcrypt = require('bcryptjs');

const {
  sendEmail,
  templates,
} = require('../utils/emailService');

const {
  logActivity,
} = require('../utils/activityLogger');

// @desc    Create Teacher

const createTeacher = async (
  req,
  res
) => {

  try {

    const {

      name,

      email,

      password,

      phone,

      employeeId,

      subjects,

      qualification,

      experience,

      salary,

      dateOfJoining,

    } = req.body;

    // Check existing user

    const existingUser =
      await User.findOne({
        email,
      });

    if (existingUser) {

      return res.status(400).json({

        success: false,

        message:
          'Teacher with this email already exists',

      });

    }

    // Hash password

    const salt =
      bcrypt.genSaltSync(
        10
      );

    const hashedPassword =
      bcrypt.hashSync(
        password,
        salt
      );

    // Create user

    const user =
      await User.create({

        name,

        email,

        password:
          hashedPassword,

        role:
          'teacher',

        phone,

      });

    // Create teacher

    const teacher =
      await Teacher.create({

        user:
          user._id,

        employeeId,

        subjects,

        qualification,

        experience,

        salary,

        dateOfJoining,

      });

    // Populate

    const populated =
      await Teacher.findById(
        teacher._id
      ).populate(
        'user',
        '-password'
      );

    // Welcome Email

    sendEmail({

      to: email,

      ...templates.welcome(

        name,

        'Teacher',

        email,

        password

      ),

    }).catch((err) =>

      console.log(
        'Email failed:',
        err.message
      )

    );

    // ================= ACTIVITY LOG =================

    await logActivity({

      user:
        req.user.id,

      action:
        'Created teacher',

      module:
        'teacher',

      description: `Created teacher: ${name} (${email})`,

      targetId:
        teacher._id,

      targetType:
        'Teacher',

      ipAddress:
        req.ip,

    });

    return res.status(201).json({

      success: true,

      message:
        'Teacher created successfully',

      data:
        populated,

    });

  } catch (error) {

    console.error(
      'Create Teacher Error:',
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Get all teachers

const getAllTeachers =
  async (req, res) => {

    try {

      const teachers =
        await Teacher.find()

          .populate(
            'user',
            '-password'
          )

          .populate(
            'classes'
          );

      return res.status(200).json({

        success: true,

        count:
          teachers.length,

        data:
          teachers,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Get single teacher

const getTeacher =
  async (req, res) => {

    try {

      const teacher =
        await Teacher.findById(
          req.params.id
        )

          .populate(
            'user',
            '-password'
          )

          .populate(
            'classes'
          );

      if (!teacher) {

        return res.status(404).json({

          success: false,

          message:
            'Teacher not found',

        });

      }

      return res.status(200).json({

        success: true,

        data:
          teacher,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Update teacher

const updateTeacher =
  async (req, res) => {

    try {

      const teacher =
        await Teacher.findByIdAndUpdate(

          req.params.id,

          req.body,

          {

            new: true,

            runValidators: true,

          }

        )

          .populate(
            'user',
            '-password'
          )

          .populate(
            'classes'
          );

      if (!teacher) {

        return res.status(404).json({

          success: false,

          message:
            'Teacher not found',

        });

      }

      // ================= ACTIVITY LOG =================

      await logActivity({

        user:
          req.user.id,

        action:
          'Updated teacher',

        module:
          'teacher',

        description: `Updated teacher ID: ${req.params.id}`,

        targetId:
          req.params.id,

        targetType:
          'Teacher',

        ipAddress:
          req.ip,

      });

      return res.status(200).json({

        success: true,

        message:
          'Teacher updated successfully',

        data:
          teacher,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Delete teacher

const deleteTeacher =
  async (req, res) => {

    try {

      const teacher =
        await Teacher.findById(
          req.params.id
        );

      if (!teacher) {

        return res.status(404).json({

          success: false,

          message:
            'Teacher not found',

        });

      }

      // Delete user

      await User.findByIdAndDelete(
        teacher.user
      );

      // Delete teacher

      await Teacher.findByIdAndDelete(
        req.params.id
      );

      // ================= ACTIVITY LOG =================

      await logActivity({

        user:
          req.user.id,

        action:
          'Deleted teacher',

        module:
          'teacher',

        description: `Deleted teacher ID: ${req.params.id}`,

        targetId:
          req.params.id,

        targetType:
          'Teacher',

        ipAddress:
          req.ip,

      });

      return res.status(200).json({

        success: true,

        message:
          'Teacher deleted successfully',

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

module.exports = {

  createTeacher,

  getAllTeachers,

  getTeacher,

  updateTeacher,

  deleteTeacher,

};