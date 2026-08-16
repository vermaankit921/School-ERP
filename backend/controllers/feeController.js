const Fee = require('../models/Fee');

const Student = require('../models/Student');

const Parent = require('../models/Parent');

const User = require('../models/User');

const {
  sendEmail,
  templates,
} = require('../utils/emailService');

const {
  createBulkNotifications,
} = require('./notificationController');

const {
  logActivity,
} = require('../utils/activityLogger');

// ================= GENERATE RECEIPT =================

const generateReceiptNumber = () => {

  return (
    'RCP' +
    Date.now() +
    Math.floor(
      Math.random() * 1000
    )
  );
};

// ================= CREATE SINGLE FEE =================

const createFee = async (
  req,
  res
) => {

  try {

    const fee =
      await Fee.create({

        ...req.body,

        receiptNumber:
          generateReceiptNumber(),

      });

    const populated =
      await Fee.findById(
        fee._id
      ).populate({

        path: 'student',

        populate: {

          path: 'user',

          select: 'name',

        },

      });

    // ================= ACTIVITY LOG =================

    await logActivity({

      user:
        req.user.id,

      action:
        'Created fee',

      module:
        'fee',

      description: `Created ${req.body.feeType} fee of ₹${req.body.amount}`,

      targetId:
        fee._id,

      targetType:
        'Fee',

      ipAddress:
        req.ip,

    });

    return res.status(201).json({

      success: true,

      message:
        'Fee record created',

      data:
        populated,

    });

  } catch (error) {

    console.error(
      'Create Fee Error:',
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// ================= CREATE BULK FEES =================

const createBulkFee =
  async (req, res) => {

    try {

      const {

        classId,

        feeType,

        amount,

        dueDate,

        month,

        academicYear,

      } = req.body;

      const students =
        await Student.find({

          class: classId,

          isActive: true,

        }).populate(
          'user',
          'name email'
        );

      if (
        students.length === 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            'No students in this class',

        });

      }

      // ================= CREATE FEES =================

      const fees =
        await Promise.all(

          students.map(
            (student) =>

              Fee.create({

                student:
                  student._id,

                feeType,

                amount,

                dueDate,

                month,

                academicYear:
                  academicYear ||
                  '2024-2025',

                receiptNumber:
                  generateReceiptNumber(),

              })
          )
        );

      // ================= EMAILS + NOTIFICATIONS =================

      students.forEach(
        async (student) => {

          try {

            // ================= EMAIL TO STUDENT =================

            sendEmail({

              to:
                student.user
                  .email,

              ...templates.feeReminder(

                student.user.name,

                feeType,

                amount,

                dueDate
              ),

            }).catch(() => {});

            // ================= GET PARENTS =================

            const parents =
              await Parent.find({

                children:
                  student._id,

              }).populate(
                'user'
              );

            // ================= EMAIL TO PARENTS =================

            parents.forEach(
              (parent) => {

                if (
                  parent.user
                    ?.email
                ) {

                  sendEmail({

                    to:
                      parent.user
                        .email,

                    ...templates.feeReminder(

                      student.user
                        .name,

                      feeType,

                      amount,

                      dueDate
                    ),

                  }).catch(
                    () => {}
                  );
                }
              }
            );

            // ================= STUDENT NOTIFICATION =================

            await createBulkNotifications(

              [
                student.user
                  ?._id ||
                  student.user,
              ],

              {

                type: 'fee',

                title:
                  'New Fee Added',

                message: `${feeType} fee of ₹${amount} added. Due: ${new Date(
                  dueDate
                ).toLocaleDateString()}`,

                icon: '💰',

                priority:
                  'medium',

                link:
                  '/student/fees',

              }
            );

            // ================= PARENT NOTIFICATION =================

            if (
              parents.length > 0
            ) {

              const parentIds =
                parents.map(
                  (p) =>
                    p.user
                );

              await createBulkNotifications(

                parentIds,

                {

                  type: 'fee',

                  title:
                    'New Fee for Your Child',

                  message: `${feeType} fee of ₹${amount} added for ${student.user.name}`,

                  icon: '💰',

                  priority:
                    'medium',

                  link:
                    '/parent/fees',

                }
              );
            }

          } catch (e) {

            console.log(
              'Notification/Email Error:',
              e.message
            );

          }
        }
      );

      // ================= ACTIVITY LOG =================

      await logActivity({

        user:
          req.user.id,

        action:
          'Created bulk fees',

        module:
          'fee',

        description: `Created ${feeType} fees for ${fees.length} students`,

        targetId:
          classId,

        targetType:
          'Class',

        ipAddress:
          req.ip,

      });

      return res.status(201).json({

        success: true,

        message: `Fee created for ${fees.length} students. Notifications sent.`,

        data:
          fees,

      });

    } catch (error) {

      console.error(
        'Bulk Fee Error:',
        error
      );

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// ================= GET ALL FEES =================

const getAllFees = async (
  req,
  res
) => {

  try {

    const {

      status,

      feeType,

      classId,

    } = req.query;

    let query = {};

    if (status)
      query.status =
        status;

    if (feeType)
      query.feeType =
        feeType;

    let fees =
      await Fee.find(query)

        .populate({

          path: 'student',

          populate: {

            path:
              'user class',

            select:
              'name email section',

          },

        })

        .sort({

          dueDate: -1,

        });

    if (classId) {

      fees = fees.filter(
        (f) =>

          f.student?.class?._id?.toString() ===
          classId
      );

    }

    const totalAmount =
      fees.reduce(
        (sum, f) =>
          sum + f.amount,
        0
      );

    const paidAmount =
      fees

        .filter(
          (f) =>
            f.status ===
            'paid'
        )

        .reduce(
          (sum, f) =>
            sum + f.amount,
          0
        );

    const pendingAmount =
      totalAmount -
      paidAmount;

    return res.status(200).json({

      success: true,

      count:
        fees.length,

      stats: {

        totalAmount,

        paidAmount,

        pendingAmount,

      },

      data:
        fees,

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// ================= GET STUDENT FEES =================

const getStudentFees =
  async (req, res) => {

    try {

      const fees =
        await Fee.find({

          student:
            req.params
              .studentId,

        }).sort({

          dueDate: -1,

        });

      const totalDue =
        fees

          .filter(
            (f) =>
              f.status !==
              'paid'
          )

          .reduce(
            (sum, f) =>
              sum + f.amount,
            0
          );

      const totalPaid =
        fees

          .filter(
            (f) =>
              f.status ===
              'paid'
          )

          .reduce(
            (sum, f) =>
              sum + f.amount,
            0
          );

      return res.status(200).json({

        success: true,

        summary: {

          totalDue,

          totalPaid,

          total:
            totalDue +
            totalPaid,

        },

        data:
          fees,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// ================= GET MY FEES =================

const getMyFees = async (
  req,
  res
) => {

  try {

    const student =
      await Student.findOne({

        user:
          req.user.id,

      });

    if (!student) {

      return res.status(404).json({

        success: false,

        message:
          'Student not found',

      });

    }

    const fees =
      await Fee.find({

        student:
          student._id,

      }).sort({

        dueDate: -1,

      });

    const totalDue =
      fees

        .filter(
          (f) =>
            f.status !==
            'paid'
        )

        .reduce(
          (sum, f) =>
            sum + f.amount,
          0
        );

    const totalPaid =
      fees

        .filter(
          (f) =>
            f.status ===
            'paid'
        )

        .reduce(
          (sum, f) =>
            sum + f.amount,
          0
        );

    return res.status(200).json({

      success: true,

      summary: {

        totalDue,

        totalPaid,

      },

      data:
        fees,

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// ================= GET CHILDREN FEES =================

const getChildrenFees =
  async (req, res) => {

    try {

      const parent =
        await Parent.findOne({

          user:
            req.user.id,

        });

      if (!parent) {

        return res.status(404).json({

          success: false,

          message:
            'Parent not found',

        });

      }

      const fees =
        await Fee.find({

          student: {

            $in:
              parent.children,

          },

        })

          .populate({

            path:
              'student',

            populate: {

              path:
                'user',

              select:
                'name',

            },

          })

          .sort({

            dueDate: -1,

          });

      const totalDue =
        fees

          .filter(
            (f) =>
              f.status !==
              'paid'
          )

          .reduce(
            (sum, f) =>
              sum + f.amount,
            0
          );

      const totalPaid =
        fees

          .filter(
            (f) =>
              f.status ===
              'paid'
          )

          .reduce(
            (sum, f) =>
              sum + f.amount,
            0
          );

      return res.status(200).json({

        success: true,

        summary: {

          totalDue,

          totalPaid,

        },

        data:
          fees,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// ================= UPDATE FEE =================

const updateFee = async (
  req,
  res
) => {

  try {

    const updates = {

      ...req.body,

    };

    if (

      updates.status ===
        'paid' &&

      !updates.paidDate

    ) {

      updates.paidDate =
        new Date();

      updates.paidBy =
        req.user.id;

    }

    const fee =
      await Fee.findByIdAndUpdate(

        req.params.id,

        updates,

        {

          new: true,

          runValidators: true,

        }

      );

    if (!fee) {

      return res.status(404).json({

        success: false,

        message:
          'Fee not found',

      });

    }

    // ================= ACTIVITY LOG =================

    await logActivity({

      user:
        req.user.id,

      action:
        'Updated fee',

      module:
        'fee',

      description: `Updated fee ID: ${req.params.id}`,

      targetId:
        req.params.id,

      targetType:
        'Fee',

      ipAddress:
        req.ip,

    });

    return res.status(200).json({

      success: true,

      message:
        'Fee updated successfully',

      data:
        fee,

    });

  } catch (error) {

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// ================= DELETE FEE =================

const deleteFee = async (
  req,
  res
) => {

  try {

    await Fee.findByIdAndDelete(
      req.params.id
    );

    // ================= ACTIVITY LOG =================

    await logActivity({

      user:
        req.user.id,

      action:
        'Deleted fee',

      module:
        'fee',

      description: `Deleted fee ID: ${req.params.id}`,

      targetId:
        req.params.id,

      targetType:
        'Fee',

      ipAddress:
        req.ip,

    });

    return res.status(200).json({

      success: true,

      message:
        'Fee deleted',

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

  createFee,

  createBulkFee,

  getAllFees,

  getStudentFees,

  getMyFees,

  getChildrenFees,

  updateFee,

  deleteFee,

};