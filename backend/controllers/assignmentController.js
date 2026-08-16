const Assignment = require('../models/Assignment');
const Student = require('../models/Student');

// @desc    Create assignment
const createAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.create({
      ...req.body,
      createdBy: req.user.id,
    });

    const populated = await Assignment.findById(assignment._id).populate('class');

    return res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: populated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all assignments
const getAllAssignments = async (req, res) => {
  try {
    const { classId } = req.query;
    let query = {};
    if (classId) query.class = classId;

    const assignments = await Assignment.find(query)
      .populate('class')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single assignment
const getAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('class')
      .populate('createdBy', 'name')
      .populate({
        path: 'submissions.student',
        populate: { path: 'user', select: 'name' },
      });

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    return res.status(200).json({ success: true, data: assignment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my assignments (student)
const getMyAssignments = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const assignments = await Assignment.find({ class: student.class })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    // Mark submission status for current student
    const formatted = assignments.map(a => {
      const mySubmission = a.submissions.find(s => s.student?.toString() === student._id.toString());
      return {
        _id: a._id,
        title: a.title,
        description: a.description,
        subject: a.subject,
        dueDate: a.dueDate,
        totalMarks: a.totalMarks,
        status: a.status,
        createdBy: a.createdBy,
        createdAt: a.createdAt,
        mySubmission: mySubmission || null,
        isSubmitted: !!mySubmission,
      };
    });

    return res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit assignment
const submitAssignment = async (req, res) => {
  try {
    const { content } = req.body;
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    // Check if already submitted
    const existingIndex = assignment.submissions.findIndex(
      s => s.student?.toString() === student._id.toString()
    );

    const isLate = new Date() > new Date(assignment.dueDate);
    const submissionData = {
      student: student._id,
      submittedAt: new Date(),
      content,
      status: isLate ? 'late' : 'submitted',
    };

    if (existingIndex !== -1) {
      assignment.submissions[existingIndex] = submissionData;
    } else {
      assignment.submissions.push(submissionData);
    }

    await assignment.save();

    return res.status(200).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: assignment,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Grade submission
const gradeSubmission = async (req, res) => {
  try {
    const { marks, feedback, studentId } = req.body;
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    const submission = assignment.submissions.find(
      s => s.student?.toString() === studentId
    );

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    submission.marks = marks;
    submission.feedback = feedback;
    submission.status = 'graded';

    await assignment.save();

    return res.status(200).json({
      success: true,
      message: 'Submission graded',
      data: assignment,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete assignment
const deleteAssignment = async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Assignment deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createAssignment,
  getAllAssignments,
  getAssignment,
  getMyAssignments,
  submitAssignment,
  gradeSubmission,
  deleteAssignment,
};