const ActivityLog = require('../models/ActivityLog');

const logActivity = async (data) => {
  try {
    await ActivityLog.create(data);
  } catch (error) {
    console.error('Activity log error:', error.message);
  }
};

// Middleware to auto-log activities
const activityMiddleware = (action, module) => async (req, res, next) => {
  // Store original res.json
  const originalJson = res.json.bind(res);

  res.json = function (data) {
    // Only log successful operations
    if (data.success && req.user) {
      logActivity({
        user: req.user.id,
        action,
        module,
        description: `${req.method} ${req.originalUrl}`,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
      });
    }
    return originalJson(data);
  };

  next();
};

module.exports = { logActivity, activityMiddleware };