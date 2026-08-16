const Salary = require('../models/Salary');
const Teacher = require('../models/Teacher');

const createSalary = async (req, res) => {
  try {
    const salary = await Salary.create({
      ...req.body,
      processedBy: req.user.id,
    });
    const populated = await Salary.findById(salary._id).populate({
      path: 'teacher',
      populate: { path: 'user', select: 'name email' },
    });
    return res.status(201).json({ success: true, data: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllSalaries = async (req, res) => {
  try {
    const { month, year, status } = req.query;
    let query = {};
    if (month) query.month = month;
    if (year) query.year = year;
    if (status) query.status = status;

    const salaries = await Salary.find(query)
      .populate({
        path: 'teacher',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    const totalGross = salaries.reduce((s, x) => s + x.grossSalary, 0);
    const totalNet = salaries.reduce((s, x) => s + x.netSalary, 0);
    const totalPaid = salaries.filter(s => s.status === 'paid').reduce((s, x) => s + x.netSalary, 0);

    return res.status(200).json({
      success: true,
      stats: { totalGross, totalNet, totalPaid, totalPending: totalNet - totalPaid },
      data: salaries,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMySalary = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });

    const salaries = await Salary.find({ teacher: teacher._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: salaries });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateSalary = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.status === 'paid' && !updates.paidDate) {
      updates.paidDate = new Date();
    }
    const salary = await Salary.findByIdAndUpdate(req.params.id, updates, { new: true });
    return res.status(200).json({ success: true, data: salary });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteSalary = async (req, res) => {
  try {
    await Salary.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createSalary, getAllSalaries, getMySalary, updateSalary, deleteSalary };