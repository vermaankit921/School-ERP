// Send notification via Socket.io
const sendRealtimeNotification = (req, recipientId, notification) => {
  try {
    const io = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');
    
    const recipientSocketId = onlineUsers.get(recipientId.toString());
    
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('new-notification', notification);
      console.log(`📨 Real-time notification sent to ${recipientId}`);
    }
  } catch (error) {
    console.error('Socket notification error:', error.message);
  }
};

// Send to multiple users
const sendBulkRealtimeNotifications = (req, recipientIds, notification) => {
  try {
    const io = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');
    
    let sentCount = 0;
    recipientIds.forEach(recipientId => {
      const socketId = onlineUsers.get(recipientId.toString());
      if (socketId) {
        io.to(socketId).emit('new-notification', notification);
        sentCount++;
      }
    });
    
    console.log(`📨 Real-time notifications sent to ${sentCount} users`);
  } catch (error) {
    console.error('Bulk socket error:', error.message);
  }
};

// Broadcast to all connected users
const broadcastAnnouncement = (req, announcement) => {
  try {
    const io = req.app.get('io');
    io.emit('new-announcement', announcement);
    console.log('📢 Announcement broadcasted to all users');
  } catch (error) {
    console.error('Broadcast error:', error.message);
  }
};

// Get online users
const getOnlineUsers = (req) => {
  try {
    const onlineUsers = req.app.get('onlineUsers');
    return Array.from(onlineUsers.keys());
  } catch (error) {
    return [];
  }
};

// Check if user is online
const isUserOnline = (req, userId) => {
  try {
    const onlineUsers = req.app.get('onlineUsers');
    return onlineUsers.has(userId.toString());
  } catch (error) {
    return false;
  }
};

module.exports = {
  sendRealtimeNotification,
  sendBulkRealtimeNotifications,
  broadcastAnnouncement,
  getOnlineUsers,
  isUserOnline,
};