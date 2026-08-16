const Student = require('../models/Student');

const User = require('../models/User');

const bcrypt = require('bcryptjs');

const {
  sendEmail,
  templates,
} = require('../utils/emailService');

const {
  logActivity,
} = require('../utils/activityLogger');

// @desc    Create student

const createStudent = async (
  req,
  res
) => {

  try {

    console.log(
      'Create student request:',
      req.body
    );

    const {

      name,

      email,

      password,

      phone,

      enrollmentNumber,

      classId,

      section,

      rollNumber,

      dateOfBirth,

      gender,

      bloodGroup,

      parent,

      address,

    } = req.body;

    // Validation

    if (
      !name ||
      !email ||
      !password
    ) {

      return res.status(400).json({

        success: false,

        message:
          'Name, email, and password are required',

      });

    }

    // Check existing user

    const existingUser =
      await User.findOne({
        email,
      });

    if (existingUser) {

      return res.status(400).json({

        success: false,

        message:
          'Student with this email already exists',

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

        phone:
          phone || '',

        role:
          'student',

      });

    console.log(
      'User created:',
      user._id
    );

    // Create student profile

    const student =
      await Student.create({

        user:
          user._id,

        enrollmentNumber,

        class:
          classId,

        section,

        rollNumber,

        dateOfBirth,

        gender,

        bloodGroup:
          bloodGroup || '',

        parent:
          parent || {},

        address:
          address || {},

      });

    console.log(
      'Student created:',
      student._id
    );

    // Populate

    const populated =
      await Student.findById(
        student._id
      )

        .populate(
          'user',
          '-password'
        )

        .populate(
          'class'
        );

    // Welcome Email

    sendEmail({

      to: email,

      ...templates.welcome(

        name,

        'Student',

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
        'Created student',

      module:
        'student',

      description: `Created student: ${name} (${email})`,

      targetId:
        student._id,

      targetType:
        'Student',

      ipAddress:
        req.ip,

    });

    return res.status(201).json({

      success: true,

      message:
        'Student created successfully',

      data:
        populated,

    });

  } catch (error) {

    console.error(
      'Create Student Error:',
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Get all students

const getAllStudents =
  async (req, res) => {

    try {

      const {

        classId,

        section,

        search,

      } = req.query;

      let query = {

        isActive: true,

      };

      if (classId)
        query.class =
          classId;

      if (section)
        query.section =
          section;

      let students =
        await Student.find(
          query
        )

          .populate(
            'user',
            '-password'
          )

          .populate(
            'class'
          )

          .sort({
            rollNumber: 1,
          });

      if (search) {

        students =
          students.filter(
            (s) =>

              s.user?.name
                ?.toLowerCase()
                .includes(
                  search.toLowerCase()
                ) ||

              s.enrollmentNumber
                ?.toLowerCase()
                .includes(
                  search.toLowerCase()
                )
          );
      }

      return res.status(200).json({

        success: true,

        count:
          students.length,

        data:
          students,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Get single student

const getStudent =
  async (req, res) => {

    try {

      const student =
        await Student.findById(
          req.params.id
        )

          .populate(
            'user',
            '-password'
          )

          .populate(
            'class'
          );

      if (!student) {

        return res.status(404).json({

          success: false,

          message:
            'Student not found',

        });

      }

      return res.status(200).json({

        success: true,

        data:
          student,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Update student

const updateStudent =
  async (req, res) => {

    try {

      const student =
        await Student.findByIdAndUpdate(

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
            'class'
          );

      if (!student) {

        return res.status(404).json({

          success: false,

          message:
            'Student not found',

        });

      }

      // Activity Log

      await logActivity({

        user:
          req.user.id,

        action:
          'Updated student',

        module:
          'student',

        description: `Updated student ID: ${req.params.id}`,

        targetId:
          req.params.id,

        targetType:
          'Student',

        ipAddress:
          req.ip,

      });

      return res.status(200).json({

        success: true,

        message:
          'Student updated',

        data:
          student,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Delete student (soft delete)

const deleteStudent =
  async (req, res) => {

    try {

      const student =
        await Student.findById(
          req.params.id
        );

      if (!student) {

        return res.status(404).json({

          success: false,

          message:
            'Student not found',

        });

      }

      // Soft delete

      student.isActive =
        false;

      await student.save();

      // Deactivate user

      await User.findByIdAndUpdate(

        student.user,

        {

          isActive: false,

        }

      );

      // ================= ACTIVITY LOG =================

      await logActivity({

        user:
          req.user.id,

        action:
          'Deleted student',

        module:
          'student',

        description: `Deleted student ID: ${req.params.id}`,

        targetId:
          req.params.id,

        targetType:
          'Student',

        ipAddress:
          req.ip,

      });

      return res.status(200).json({

        success: true,

        message:
          'Student deleted',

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

  createStudent,

  getAllStudents,

  getStudent,

  updateStudent,

  deleteStudent,

};