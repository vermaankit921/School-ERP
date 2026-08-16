const Holiday = require('../models/Holiday');

// Create holiday
const createHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.create({
      ...req.body,
      createdBy: req.user.id,
    });
    return res.status(201).json({ success: true, data: holiday });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get all holidays
const getAllHolidays = async (req, res) => {
  try {
    const { year, month, type } = req.query;
    let query = {};

    if (year) {
      const startOfYear = new Date(`${year}-01-01`);
      const endOfYear = new Date(`${year}-12-31`);
      query.startDate = { $gte: startOfYear, $lte: endOfYear };
    }

    if (type) query.type = type;

    const holidays = await Holiday.find(query)
      .populate('createdBy', 'name')
      .sort({ startDate: 1 });

    return res.status(200).json({
      success: true,
      count: holidays.length,
      data: holidays,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get upcoming holidays
const getUpcomingHolidays = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const holidays = await Holiday.find({
      startDate: { $gte: today },
    })
      .sort({ startDate: 1 })
      .limit(10);

    return res.status(200).json({ success: true, data: holidays });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update holiday
const updateHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.status(200).json({ success: true, data: holiday });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete holiday
const deleteHoliday = async (req, res) => {
  try {
    await Holiday.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get calendar data (events + holidays)
const getCalendarData = async (req, res) => {
  try {
    const { month, year } = req.query;
    const targetMonth = month ? parseInt(month) : new Date().getMonth();
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const startOfMonth = new Date(targetYear, targetMonth, 1);
    const endOfMonth = new Date(targetYear, targetMonth + 1, 0);

    const holidays = await Holiday.find({
      $or: [
        { startDate: { $gte: startOfMonth, $lte: endOfMonth } },
        { endDate: { $gte: startOfMonth, $lte: endOfMonth } },
        {
          $and: [
            { startDate: { $lte: startOfMonth } },
            { endDate: { $gte: endOfMonth } },
          ],
        },
      ],
    });

    return res.status(200).json({
      success: true,
      data: {
        holidays,
        month: targetMonth,
        year: targetYear,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createHoliday,
  getAllHolidays,
  getUpcomingHolidays,
  updateHoliday,
  deleteHoliday,
  getCalendarData,
};