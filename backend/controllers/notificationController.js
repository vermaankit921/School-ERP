const Notification = require('../models/Notification');
const { sendRealtimeNotification, sendBulkRealtimeNotifications } = require('../utils/socketHelper');

// Helper - creates notification AND sends real-time
const createNotification = async (req, data) => {
  try {
    const notification = await Notification.create(data);
    
    // Send real-time if req is available
    if (req) {
      sendRealtimeNotification(req, data.recipient, notification);
    }
    
    return notification;
  } catch (error) {
    console.error('Notification error:', error.message);
  }
};

// Bulk create + send real-time
const createBulkNotifications = async (req, userIds, data) => {
  try {
    const notifications = userIds.map(userId => ({
      ...data,
      recipient: userId,
    }));
    
    const created = await Notification.insertMany(notifications);
    
    // Send real-time to all
    if (req) {
      sendBulkRealtimeNotifications(req, userIds, data);
    }
    
    return created;
  } catch (error) {
    console.error('Bulk notification error:', error.message);
  }
};

// Get my notifications
const getMyNotifications = async (req, res) => {
  try {
    const { unreadOnly } = req.query;
    let query = { recipient: req.user.id };
    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    const notifications = await Notification.find(query)
      .populate('sender', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }

    return res.status(200).json({ success: true, data: notification });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, isRead: false },
      { isRead: true, readAt: new Date() }
    );
    return res.status(200).json({ success: true, message: 'All marked as read' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user.id,
    });
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ recipient: req.user.id });
    return res.status(200).json({ success: true, message: 'All deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createNotification,
  createBulkNotifications,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
};