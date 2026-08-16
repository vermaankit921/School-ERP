const Transport = require('../models/Transport');

const createBus = async (req, res) => {
  try {
    const bus = await Transport.create(req.body);
    return res.status(201).json({ success: true, data: bus });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllBuses = async (req, res) => {
  try {
    const buses = await Transport.find()
      .populate({ path: 'students', populate: { path: 'user', select: 'name' } })
      .sort({ busNumber: 1 });
    return res.status(200).json({ success: true, count: buses.length, data: buses });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateBus = async (req, res) => {
  try {
    const bus = await Transport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.status(200).json({ success: true, data: bus });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteBus = async (req, res) => {
  try {
    await Transport.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const assignStudent = async (req, res) => {
  try {
    const { studentId } = req.body;
    const bus = await Transport.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { students: studentId } },
      { new: true }
    );
    return res.status(200).json({ success: true, data: bus });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const removeStudent = async (req, res) => {
  try {
    const { studentId } = req.body;
    const bus = await Transport.findByIdAndUpdate(
      req.params.id,
      { $pull: { students: studentId } },
      { new: true }
    );
    return res.status(200).json({ success: true, data: bus });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createBus, getAllBuses, updateBus, deleteBus, assignStudent, removeStudent };