const Exam = require('../models/Exam');
const Result = require('../models/Result');
const Student = require('../models/Student');

// @desc    Create new exam
const createExam = async (req, res) => {
  try {
    const exam = await Exam.create({
      ...req.body,
      createdBy: req.user.id,
    });

    const populated = await Exam.findById(exam._id).populate('class');

    return res.status(201).json({
      success: true,
      message: 'Exam created successfully',
      data: populated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all exams
const getAllExams = async (req, res) => {
  try {
    const { classId } = req.query;
    let query = {};
    if (classId) query.class = classId;

    const exams = await Exam.find(query)
      .populate('class')
      .sort({ examDate: -1 });

    return res.status(200).json({
      success: true,
      count: exams.length,
      data: exams,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single exam with results
const getExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id).populate('class');
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    const results = await Result.find({ exam: req.params.id })
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name' },
      });

    return res.status(200).json({
      success: true,
      data: exam,
      results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update exam
const updateExam = async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: 'Exam updated',
      data: exam,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete exam
const deleteExam = async (req, res) => {
  try {
    await Result.deleteMany({ exam: req.params.id });
    await Exam.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Exam and results deleted',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload marks for students
const uploadMarks = async (req, res) => {
  try {
    const { examId, marksData } = req.body;
    // marksData = [{ studentId, marksObtained, remarks }]

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    const results = [];
    for (const mark of marksData) {
      try {
        const existing = await Result.findOne({
          student: mark.studentId,
          exam: examId,
        });

        if (existing) {
          existing.marksObtained = mark.marksObtained;
          existing.totalMarks = exam.totalMarks;
          existing.remarks = mark.remarks || '';
          existing.uploadedBy = req.user.id;
          await existing.save();
          results.push(existing);
        } else {
          const result = await Result.create({
            student: mark.studentId,
            exam: examId,
            marksObtained: mark.marksObtained,
            totalMarks: exam.totalMarks,
            remarks: mark.remarks || '',
            uploadedBy: req.user.id,
          });
          results.push(result);
        }
      } catch (err) {
        console.error('Error for student:', mark.studentId, err.message);
      }
    }

    exam.status = 'completed';
    await exam.save();

    return res.status(200).json({
      success: true,
      message: `Marks uploaded for ${results.length} students`,
      data: results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's results (Report Card)
const getMyResults = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const results = await Result.find({ student: student._id })
      .populate('exam')
      .sort({ createdAt: -1 });

    // Calculate overall stats
    const total = results.length;
    const totalMarks = results.reduce((sum, r) => sum + r.totalMarks, 0);
    const obtained = results.reduce((sum, r) => sum + r.marksObtained, 0);
    const overallPercentage = totalMarks > 0 ? ((obtained / totalMarks) * 100).toFixed(2) : 0;
    const passed = results.filter(r => r.status === 'pass').length;
    const failed = results.filter(r => r.status === 'fail').length;

    return res.status(200).json({
      success: true,
      summary: { total, totalMarks, obtained, overallPercentage, passed, failed },
      data: results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student results by ID (for admin/teacher/parent)
const getStudentResults = async (req, res) => {
  try {
    const results = await Result.find({ student: req.params.studentId })
      .populate('exam')
      .sort({ createdAt: -1 });

    const total = results.length;
    const totalMarks = results.reduce((sum, r) => sum + r.totalMarks, 0);
    const obtained = results.reduce((sum, r) => sum + r.marksObtained, 0);
    const overallPercentage = totalMarks > 0 ? ((obtained / totalMarks) * 100).toFixed(2) : 0;

    return res.status(200).json({
      success: true,
      summary: { total, totalMarks, obtained, overallPercentage },
      data: results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createExam,
  getAllExams,
  getExam,
  updateExam,
  deleteExam,
  uploadMarks,
  getMyResults,
  getStudentResults,
};