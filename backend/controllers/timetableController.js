const Timetable = require('../models/Timetable');
const Student = require('../models/Student');

const createOrUpdate = async (req, res) => {
  try {
    const { classId, day, periods } = req.body;

    const timetable = await Timetable.findOneAndUpdate(
      { class: classId, day },
      { periods },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Timetable saved',
      data: timetable,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getClassTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.find({ class: req.params.classId })
      .populate({
        path: 'periods.teacher',
        populate: { path: 'user', select: 'name' },
      });

    return res.status(200).json({
      success: true,
      data: timetable,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMyTimetable = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const timetable = await Timetable.find({ class: student.class })
      .populate({
        path: 'periods.teacher',
        populate: { path: 'user', select: 'name' },
      });

    return res.status(200).json({
      success: true,
      data: timetable,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createOrUpdate, getClassTimetable, getMyTimetable };