const Attendance = require('../models/Attendance');

const Student = require('../models/Student');

const Parent = require('../models/Parent');

const {
  createBulkNotifications,
} = require('./notificationController');

// @desc    Mark attendance (TEACHER ONLY)

const markAttendance = async (
  req,
  res
) => {

  try {

    const {
      classId,
      date,
      attendanceData,
    } = req.body;

    if (
      !classId ||
      !date ||
      !attendanceData ||
      !Array.isArray(
        attendanceData
      )
    ) {

      return res.status(400).json({

        success: false,

        message:
          'Class ID, date and attendance data are required',

      });

    }

    const attendanceDate =
      new Date(date);

    attendanceDate.setHours(
      0,
      0,
      0,
      0
    );

    const results = [];

    const errors = [];

    // Save attendance

    for (const record of attendanceData) {

      try {

        const existing =
          await Attendance.findOne({

            student:
              record.studentId,

            date:
              attendanceDate,

          });

        if (existing) {

          existing.status =
            record.status;

          existing.remark =
            record.remark || '';

          existing.markedBy =
            req.user.id;

          await existing.save();

          results.push(existing);

        } else {

          const attendance =
            await Attendance.create({

              student:
                record.studentId,

              class: classId,

              date:
                attendanceDate,

              status:
                record.status,

              remark:
                record.remark || '',

              markedBy:
                req.user.id,

            });

          results.push(
            attendance
          );

        }
      } catch (err) {

        errors.push({

          studentId:
            record.studentId,

          error:
            err.message,

        });

      }
    }

    // ================= NOTIFICATIONS =================

    try {

      const absentStudents =
        attendanceData.filter(
          (a) =>
            a.status ===
            'absent'
        );

      if (
        absentStudents.length > 0
      ) {

        for (const record of absentStudents) {

          try {

            const student =
              await Student.findById(
                record.studentId
              ).populate(
                'user'
              );

            const parents =
              await Parent.find({

                children:
                  record.studentId,

              });

            if (
              student &&
              parents.length > 0
            ) {

              const parentUserIds =
                parents.map(
                  (p) => p.user
                );

              await createBulkNotifications(

                parentUserIds,

                {

                  type:
                    'attendance',

                  title:
                    'Attendance Alert',

                  message: `${student.user?.name} was marked absent on ${new Date(
                    date
                  ).toLocaleDateString()}`,

                  icon: '❌',

                  priority:
                    'high',

                  link:
                    '/parent/children',

                  sender:
                    req.user.id,

                }
              );
            }
          } catch (notificationError) {

            console.error(
              'Notification Error:',
              notificationError.message
            );

          }
        }
      }
    } catch (notifyErr) {

      console.error(
        'Attendance Notification Error:',
        notifyErr.message
      );

    }

    return res.status(200).json({

      success: true,

      message: `Attendance marked for ${results.length} students`,

      data: results,

      errors,

    });

  } catch (error) {

    console.error(
      'Mark Attendance Error:',
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message,

    });

  }
};

// @desc    Get class attendance on specific date

const getClassAttendance =
  async (req, res) => {

    try {

      const { date } =
        req.query;

      const { classId } =
        req.params;

      const attendanceDate =
        date
          ? new Date(date)
          : new Date();

      attendanceDate.setHours(
        0,
        0,
        0,
        0
      );

      const nextDay =
        new Date(
          attendanceDate
        );

      nextDay.setDate(
        nextDay.getDate() + 1
      );

      const attendance =
        await Attendance.find({

          class: classId,

          date: {
            $gte:
              attendanceDate,

            $lt: nextDay,
          },

        }).populate({

          path: 'student',

          populate: {
            path: 'user',
            select: 'name',
          },

        });

      return res.status(200).json({

        success: true,

        count:
          attendance.length,

        data: attendance,

      });

    } catch (error) {

      console.error(
        'Get Class Attendance Error:',
        error
      );

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Get daily stats for pie chart

const getDailyStats =
  async (req, res) => {

    try {

      const { date } =
        req.query;

      const { classId } =
        req.params;

      const attendanceDate =
        date
          ? new Date(date)
          : new Date();

      attendanceDate.setHours(
        0,
        0,
        0,
        0
      );

      const nextDay =
        new Date(
          attendanceDate
        );

      nextDay.setDate(
        nextDay.getDate() + 1
      );

      const attendance =
        await Attendance.find({

          class: classId,

          date: {
            $gte:
              attendanceDate,

            $lt: nextDay,
          },

        });

      const totalStudents =
        await Student.countDocuments({

          class: classId,

          isActive: true,

        });

      const present =
        attendance.filter(
          (a) =>
            a.status ===
            'present'
        ).length;

      const absent =
        attendance.filter(
          (a) =>
            a.status ===
            'absent'
        ).length;

      const late =
        attendance.filter(
          (a) =>
            a.status ===
            'late'
        ).length;

      const excused =
        attendance.filter(
          (a) =>
            a.status ===
            'excused'
        ).length;

      const notMarked =
        totalStudents -
        attendance.length;

      return res.status(200).json({

        success: true,

        data: {

          totalStudents,

          marked:
            attendance.length,

          notMarked,

          present,

          absent,

          late,

          excused,

          percentage:
            totalStudents > 0
              ? (
                  ((present +
                    late) /
                    totalStudents) *
                  100
                ).toFixed(2)
              : 0,

        },

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Get full attendance report

const getAttendanceReport =
  async (req, res) => {

    try {

      const { classId } =
        req.params;

      const {
        startDate,
        endDate,
      } = req.query;

      const students =
        await Student.find({

          class: classId,

          isActive: true,

        }).populate(
          'user',
          'name email'
        );

      let dateFilter = {};

      if (
        startDate &&
        endDate
      ) {

        dateFilter = {

          date: {
            $gte:
              new Date(
                startDate
              ),

            $lte:
              new Date(
                endDate
              ),
          },

        };
      }

      const report =
        await Promise.all(

          students.map(
            async (
              student
            ) => {

              const attendance =
                await Attendance.find({

                  student:
                    student._id,

                  ...dateFilter,

                });

              const total =
                attendance.length;

              const present =
                attendance.filter(
                  (a) =>
                    a.status ===
                    'present'
                ).length;

              const absent =
                attendance.filter(
                  (a) =>
                    a.status ===
                    'absent'
                ).length;

              const late =
                attendance.filter(
                  (a) =>
                    a.status ===
                    'late'
                ).length;

              const excused =
                attendance.filter(
                  (a) =>
                    a.status ===
                    'excused'
                ).length;

              const percentage =
                total > 0
                  ? (
                      ((present +
                        late) /
                        total) *
                      100
                    ).toFixed(2)
                  : 0;

              return {

                student: {

                  _id:
                    student._id,

                  name:
                    student.user
                      ?.name,

                  email:
                    student.user
                      ?.email,

                  rollNumber:
                    student.rollNumber,

                  enrollmentNumber:
                    student.enrollmentNumber,

                },

                stats: {

                  total,

                  present,

                  absent,

                  late,

                  excused,

                  percentage,

                },

              };
            }
          )
        );

      report.sort(
        (a, b) =>
          parseFloat(
            b.stats
              .percentage
          ) -
          parseFloat(
            a.stats
              .percentage
          )
      );

      return res.status(200).json({

        success: true,

        count:
          report.length,

        data: report,

      });

    } catch (error) {

      console.error(
        'Report Error:',
        error
      );

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Get attendance for specific student

const getStudentAttendance =
  async (req, res) => {

    try {

      const {
        startDate,
        endDate,
      } = req.query;

      const { studentId } =
        req.params;

      let query = {
        student: studentId,
      };

      if (
        startDate &&
        endDate
      ) {

        query.date = {

          $gte:
            new Date(
              startDate
            ),

          $lte:
            new Date(
              endDate
            ),

        };
      }

      const attendance =
        await Attendance.find(
          query
        ).sort({
          date: -1,
        });

      const total =
        attendance.length;

      const present =
        attendance.filter(
          (a) =>
            a.status ===
            'present'
        ).length;

      const absent =
        attendance.filter(
          (a) =>
            a.status ===
            'absent'
        ).length;

      const late =
        attendance.filter(
          (a) =>
            a.status ===
            'late'
        ).length;

      const excused =
        attendance.filter(
          (a) =>
            a.status ===
            'excused'
        ).length;

      const percentage =
        total > 0
          ? (
              ((present +
                late) /
                total) *
              100
            ).toFixed(2)
          : 0;

      return res.status(200).json({

        success: true,

        summary: {

          total,

          present,

          absent,

          late,

          excused,

          percentage,

        },

        data: attendance,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Get my attendance

const getMyAttendance =
  async (req, res) => {

    try {

      const student =
        await Student.findOne({

          user: req.user.id,

        });

      if (!student) {

        return res.status(404).json({

          success: false,

          message:
            'Student profile not found',

        });

      }

      const attendance =
        await Attendance.find({

          student:
            student._id,

        })
          .sort({
            date: -1,
          })
          .limit(30);

      const total =
        attendance.length;

      const present =
        attendance.filter(
          (a) =>
            a.status ===
            'present'
        ).length;

      const absent =
        attendance.filter(
          (a) =>
            a.status ===
            'absent'
        ).length;

      const late =
        attendance.filter(
          (a) =>
            a.status ===
            'late'
        ).length;

      const percentage =
        total > 0
          ? (
              ((present +
                late) /
                total) *
              100
            ).toFixed(2)
          : 0;

      return res.status(200).json({

        success: true,

        summary: {

          total,

          present,

          absent,

          late,

          percentage,

        },

        data: attendance,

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

  markAttendance,

  getClassAttendance,

  getStudentAttendance,

  getMyAttendance,

  getDailyStats,

  getAttendanceReport,

};