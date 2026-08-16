const Notice = require('../models/Notice');

const User = require('../models/User');

const {
  sendEmail,
  templates,
} = require('../utils/emailService');

// @desc    Create Notice

const { createBulkNotifications } = require('./notificationController');
const { broadcastAnnouncement } = require('../utils/socketHelper');

const createNotice = async (req, res) => {
  try {
    const notice = await Notice.create({
      ...req.body,
      postedBy: req.user.id,
    });

    const audience = req.body.targetAudience || ['all'];
    let userQuery = { isActive: true };
    
    if (!audience.includes('all')) {
      userQuery.role = { $in: audience };
    }
    
    const users = await User.find(userQuery).select('_id');
    const userIds = users.map(u => u._id);

    // Create notifications + send real-time
    await createBulkNotifications(req, userIds, {
      type: 'notice',
      title: `📢 New Notice: ${notice.title}`,
      message: notice.description.substring(0, 100),
      icon: '📢',
      priority: notice.type === 'urgent' ? 'high' : 'medium',
      link: '/notices',
      sender: req.user.id,
    });

    // Broadcast announcement to ALL connected users
    broadcastAnnouncement(req, {
      title: `📢 ${notice.title}`,
      message: notice.description.substring(0, 100),
      type: notice.type,
      time: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: `Notice posted! ${userIds.length} users notified.`,
      data: notice,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all notices

const getAllNotices =
  async (req, res) => {

    try {

      const userRole =
        req.user.role;

      const notices =
        await Notice.find({

          $or: [

            {
              targetAudience:
                'all',
            },

            {
              targetAudience:
                userRole,
            },

          ],

        })

          .populate(
            'postedBy',
            'name role'
          )

          .sort({

            isPinned: -1,

            createdAt: -1,

          });

      return res.status(200).json({

        success: true,

        count:
          notices.length,

        data: notices,

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

// @desc    Delete notice

const deleteNotice =
  async (req, res) => {

    try {

      await Notice.findByIdAndDelete(
        req.params.id
      );

      return res.status(200).json({

        success: true,

        message:
          'Notice deleted',

      });

    } catch (error) {

      return res.status(500).json({

        success: false,

        message:
          error.message,

      });

    }
  };

module.exports = {

  createNotice,

  getAllNotices,

  deleteNotice,

};