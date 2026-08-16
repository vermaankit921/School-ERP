const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Parent = require('../models/Parent');
const Class = require('../models/Class');
const Fee = require('../models/Fee');

const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.status(200).json({ success: true, results: {} });
    }

    const searchRegex = new RegExp(q, 'i');

    const [students, teachers, parents, classes] = await Promise.all([
      Student.find({
        $or: [
          { enrollmentNumber: searchRegex },
          { rollNumber: !isNaN(q) ? parseInt(q) : -1 },
        ],
      })
        .populate({
          path: 'user',
          match: { $or: [{ name: searchRegex }, { email: searchRegex }] },
        })
        .populate('class')
        .limit(10)
        .lean(),

      Teacher.find({
        $or: [{ employeeId: searchRegex }],
      })
        .populate({
          path: 'user',
          match: { $or: [{ name: searchRegex }, { email: searchRegex }] },
        })
        .limit(10)
        .lean(),

      Parent.find()
        .populate({
          path: 'user',
          match: { $or: [{ name: searchRegex }, { email: searchRegex }] },
        })
        .limit(10)
        .lean(),

      Class.find({
        $or: [{ name: searchRegex }, { section: searchRegex }, { academicYear: searchRegex }],
      }).limit(10).lean(),
    ]);

    // Filter out entries where user populate didn't match
    const filteredStudents = students.filter(s => s.user);
    const filteredTeachers = teachers.filter(t => t.user);
    const filteredParents = parents.filter(p => p.user);

    return res.status(200).json({
      success: true,
      results: {
        students: filteredStudents,
        teachers: filteredTeachers,
        parents: filteredParents,
        classes,
      },
      total: filteredStudents.length + filteredTeachers.length + filteredParents.length + classes.length,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { globalSearch };