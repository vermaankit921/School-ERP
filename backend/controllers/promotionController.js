const Student = require('../models/Student');
const Class = require('../models/Class');
const Result = require('../models/Result');

// @desc    Get promotion preview (which students will be promoted)
const getPromotionPreview = async (req, res) => {
  try {
    const { fromClassId, toClassId } = req.query;

    if (!fromClassId || !toClassId) {
      return res.status(400).json({
        success: false,
        message: 'From class and to class are required',
      });
    }

    const fromClass = await Class.findById(fromClassId);
    const toClass = await Class.findById(toClassId);

    if (!fromClass || !toClass) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }

    // Get all active students in from class
    const students = await Student.find({
      class: fromClassId,
      isActive: true,
    }).populate('user', 'name email');

    // Calculate overall performance for each student
    const studentsWithPerformance = await Promise.all(
      students.map(async (student) => {
        const results = await Result.find({ student: student._id });
        
        const totalMarks = results.reduce((sum, r) => sum + r.totalMarks, 0);
        const obtainedMarks = results.reduce((sum, r) => sum + r.marksObtained, 0);
        const percentage = totalMarks > 0 ? ((obtainedMarks / totalMarks) * 100).toFixed(2) : 0;
        
        const passed = results.filter(r => r.status === 'pass').length;
        const failed = results.filter(r => r.status === 'fail').length;
        
        // Determine pass/fail (>= 35% overall)
        const isPassed = parseFloat(percentage) >= 35 && failed === 0;

        return {
          _id: student._id,
          name: student.user?.name,
          email: student.user?.email,
          enrollmentNumber: student.enrollmentNumber,
          rollNumber: student.rollNumber,
          totalExams: results.length,
          passed,
          failed,
          percentage: parseFloat(percentage),
          isPassed,
          recommendedAction: isPassed ? 'promote' : 'hold',
        };
      })
    );

    // Stats
    const stats = {
      totalStudents: students.length,
      eligibleForPromotion: studentsWithPerformance.filter(s => s.isPassed).length,
      notEligible: studentsWithPerformance.filter(s => !s.isPassed).length,
      noExams: studentsWithPerformance.filter(s => s.totalExams === 0).length,
    };

    return res.status(200).json({
      success: true,
      fromClass: { name: fromClass.name, section: fromClass.section },
      toClass: { name: toClass.name, section: toClass.section },
      stats,
      data: studentsWithPerformance,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Promote students
const promoteStudents = async (req, res) => {
  try {
    const { fromClassId, toClassId, studentIds, action, newAcademicYear } = req.body;
    // action: 'promote', 'fail', 'graduate'

    if (!studentIds || studentIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No students selected' });
    }

    const fromClass = await Class.findById(fromClassId);
    const toClass = action === 'promote' ? await Class.findById(toClassId) : null;

    const results = { promoted: [], failed: [], errors: [] };

    for (const studentId of studentIds) {
      try {
        const student = await Student.findById(studentId).populate('class');
        if (!student) {
          results.errors.push({ studentId, error: 'Student not found' });
          continue;
        }

        // Calculate final performance
        const examResults = await Result.find({ student: studentId });
        const totalMarks = examResults.reduce((sum, r) => sum + r.totalMarks, 0);
        const obtainedMarks = examResults.reduce((sum, r) => sum + r.marksObtained, 0);
        const percentage = totalMarks > 0 ? ((obtainedMarks / totalMarks) * 100).toFixed(2) : 0;

        // Determine grade
        const p = parseFloat(percentage);
        let grade = 'F';
        if (p >= 90) grade = 'A+';
        else if (p >= 80) grade = 'A';
        else if (p >= 70) grade = 'B+';
        else if (p >= 60) grade = 'B';
        else if (p >= 50) grade = 'C+';
        else if (p >= 40) grade = 'C';
        else if (p >= 35) grade = 'D';

        // Add to academic history
        const historyEntry = {
          academicYear: student.currentAcademicYear || '2024-2025',
          class: student.class._id,
          section: student.section,
          rollNumber: student.rollNumber,
          finalPercentage: parseFloat(percentage),
          finalGrade: grade,
          result: action === 'promote' ? 'promoted' : action === 'fail' ? 'not_promoted' : 'graduated',
          promotedOn: new Date(),
        };

        if (!student.academicHistory) {
          student.academicHistory = [];
        }
        student.academicHistory.push(historyEntry);

        if (action === 'promote' && toClass) {
          // Move to new class
          student.class = toClass._id;
          student.section = toClass.section;
          student.currentAcademicYear = newAcademicYear || '2025-2026';
          
          // Reset roll number (will be assigned later)
          const studentsInNewClass = await Student.find({ class: toClass._id });
          student.rollNumber = studentsInNewClass.length + 1;
          
          await student.save();
          results.promoted.push({
            id: studentId,
            name: student.user?.name,
            from: `${fromClass.name}-${fromClass.section}`,
            to: `${toClass.name}-${toClass.section}`,
            newRoll: student.rollNumber,
          });
        } else if (action === 'fail') {
          // Stay in same class, new academic year
          student.currentAcademicYear = newAcademicYear || '2025-2026';
          await student.save();
          results.failed.push({
            id: studentId,
            name: student.user?.name,
            reason: 'Did not meet promotion criteria',
          });
        } else if (action === 'graduate') {
          // Mark as graduated/passed out
          student.isActive = false;
          student.currentAcademicYear = newAcademicYear || '2025-2026';
          await student.save();
          results.promoted.push({
            id: studentId,
            name: student.user?.name,
            status: 'Graduated',
          });
        }
      } catch (err) {
        results.errors.push({ studentId, error: err.message });
      }
    }

    return res.status(200).json({
      success: true,
      message: `${results.promoted.length} promoted, ${results.failed.length} held back`,
      data: results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's academic history
const getAcademicHistory = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'name email')
      .populate('academicHistory.class');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    return res.status(200).json({
      success: true,
      data: {
        student: {
          name: student.user?.name,
          enrollmentNumber: student.enrollmentNumber,
          currentClass: student.class,
          currentSection: student.section,
          currentRoll: student.rollNumber,
        },
        history: student.academicHistory || [],
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPromotionPreview,
  promoteStudents,
  getAcademicHistory,
};