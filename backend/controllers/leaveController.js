const Leave = require('../models/Leave');

const applyLeave = async (req, res) => {
  try {
    const leave = await Leave.create({
      ...req.body,
      appliedBy: req.user.id,
      userRole: req.user.role,
    });
    return res.status(201).json({ success: true, message: 'Leave applied', data: leave });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ appliedBy: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: leaves });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate('appliedBy', 'name email role')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: leaves.length, data: leaves });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      {
        status,
        approvedBy: req.user.id,
        approvedDate: new Date(),
        rejectionReason: rejectionReason || '',
      },
      { new: true }
    );
    return res.status(200).json({ success: true, message: `Leave ${status}`, data: leave });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { applyLeave, getMyLeaves, getAllLeaves, updateLeaveStatus };