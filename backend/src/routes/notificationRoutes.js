const express = require('express');
const router = express.Router();
const NotificationService = require('../services/notificationService');
const { authMiddleware } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Notification:
 *       type: object
 *       required:
 *         - recipient
 *         - type
 *         - title
 *         - message
 *       properties:
 *         recipient:
 *           type: string
 *           description: User ID who will receive the notification
 *         sender:
 *           type: string
 *           description: User ID who sent the notification
 *         type:
 *           type: string
 *           enum: ['ISSUE_REPORTED', 'STATUS_CHANGED', 'NEW_COMMENT', 'ISSUE_ASSIGNED', 'ANNOUNCEMENT']
 *         title:
 *           type: string
 *           description: Notification title
 *         message:
 *           type: string
 *           description: Notification message
 *         issueId:
 *           type: string
 *           description: Related issue ID (if applicable)
 *         hostelId:
 *           type: string
 *           description: Related hostel ID (if applicable)
 *         isRead:
 *           type: boolean
 *           default: false
 *         priority:
 *           type: string
 *           enum: ['low', 'medium', 'high', 'urgent']
 *           default: medium
 *         actionUrl:
 *           type: string
 *           description: URL to redirect when notification is clicked
 *         createdAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of notifications per page
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 notifications:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Notification'
 *                 unreadCount:
 *                   type: integer
 *                 currentPage:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const result = await NotificationService.getUserNotifications(req.user._id, page, limit);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching notifications',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/notifications/unread-count:
 *   get:
 *     summary: Get unread notifications count
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 unreadCount:
 *                   type: integer
 */
router.get('/unread-count', authMiddleware, async (req, res) => {
  try {
    const Notification = require('../models/Notification');
    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.json({
      success: true,
      data: { unreadCount }
    });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching unread count',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   put:
 *     summary: Mark notification as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification marked as read
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Notification'
 */
router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const notification = await NotificationService.markAsRead(req.params.id, req.user._id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking notification as read',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/notifications/mark-all-read:
 *   put:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     modifiedCount:
 *                       type: integer
 */
router.put('/mark-all-read', authMiddleware, async (req, res) => {
  try {
    const result = await NotificationService.markAllAsRead(req.user._id);
    
    res.json({
      success: true,
      data: {
        modifiedCount: result.modifiedCount
      }
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking all notifications as read',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     summary: Delete notification
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const notification = await NotificationService.deleteNotification(req.params.id, req.user._id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting notification',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/notifications/send-announcement:
 *   post:
 *     summary: Send announcement notification (Admin only)
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - message
 *               - recipients
 *             properties:
 *               title:
 *                 type: string
 *               message:
 *                 type: string
 *               recipients:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of user IDs or 'all' for all users
 *               priority:
 *                 type: string
 *                 enum: ['low', 'medium', 'high', 'urgent']
 *                 default: medium
 *     responses:
 *       201:
 *         description: Announcement sent successfully
 */
router.post('/send-announcement', authMiddleware, async (req, res) => {
  try {
    // Only admins can send announcements
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can send announcements'
      });
    }

    const { title, message, recipients, priority = 'medium' } = req.body;

    if (!title || !message || !recipients) {
      return res.status(400).json({
        success: false,
        message: 'Title, message, and recipients are required'
      });
    }

    const Notification = require('../models/Notification');
    const User = require('../models/User');

    let recipientIds = [];

    if (recipients === 'all') {
      // Send to all users
      const allUsers = await User.find({}, '_id');
      recipientIds = allUsers.map(user => user._id);
    } else if (Array.isArray(recipients)) {
      recipientIds = recipients;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Recipients must be an array of user IDs or "all"'
      });
    }

    // Create notifications for all recipients
    const notifications = recipientIds.map(recipientId => ({
      recipient: recipientId,
      sender: req.user._id,
      type: 'ANNOUNCEMENT',
      title,
      message,
      priority,
      actionUrl: '/announcements'
    }));

    const createdNotifications = await Notification.insertMany(notifications);

    // Send real-time notifications
    const NotificationService = require('../services/notificationService');
    for (const notification of createdNotifications) {
      await NotificationService.sendRealTimeNotification(notification);
    }

    res.status(201).json({
      success: true,
      message: `Announcement sent to ${recipientIds.length} users`,
      data: {
        sentTo: recipientIds.length,
        notifications: createdNotifications.length
      }
    });
  } catch (error) {
    console.error('Error sending announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending announcement',
      error: error.message
    });
  }
});

module.exports = router;
