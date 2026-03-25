const Notification = require('../models/Notification');
const User = require('../models/User');
const Issue = require('../models/Issue');
const { getIO } = require('../socket');

class NotificationService {
  // Create and send notification
  static async createNotification(data) {
    try {
      const notification = new Notification(data);
      await notification.save();

      // Populate sender and recipient details
      await notification.populate([
        { path: 'sender', select: 'name email' },
        { path: 'recipient', select: 'name email' },
        { path: 'issueId', select: 'title' },
        { path: 'requestId', select: 'type status' }
      ]);

      // Send real-time notification via Socket.io
      this.sendRealTimeNotification(notification);

      console.log('Notification created and sent:', notification);
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Send real-time notification via Socket.io
  static sendRealTimeNotification(notification) {
    try {
      const io = getIO();

      // Send to specific user
      if (notification.recipient && notification.recipient._id) {
        io.to(`user_${notification.recipient._id}`).emit('notification', {
          id: notification._id,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          priority: notification.priority,
          issueId: notification.issueId,
          requestId: notification.requestId,
          actionUrl: notification.actionUrl,
          createdAt: notification.createdAt,
          sender: notification.sender ? {
            name: notification.sender.name,
            email: notification.sender.email
          } : null
        });
      }

      // Send to hostel-specific room if hostelId is present
      if (notification.hostelId) {
        io.to(`hostel_${notification.hostelId}`).emit('notification', {
          ...notification.toObject(),
          broadcast: true
        });
      }

      console.log(`Notification sent to user ${notification.recipient._id}`);
    } catch (error) {
      console.error('Error sending real-time notification:', error);
    }
  }

  // Trigger notification when issue is reported
  static async notifyIssueReported(issueId, studentId, hostelId) {
    const issue = await Issue.findById(issueId).populate('studentId', 'name');
    const hostelCaretakers = await User.find({
      role: 'caretaker',
      hostelId: hostelId
    });

    const notifications = hostelCaretakers.map(caretaker => ({
      recipient: caretaker._id,
      sender: studentId,
      type: 'ISSUE_REPORTED',
      title: 'New Issue Reported',
      message: `${issue.studentId.name} reported a new issue: ${issue.title}`,
      issueId: issueId,
      hostelId: hostelId,
      priority: 'medium',
      actionUrl: `/issues/${issueId}`
    }));

    return Promise.all(notifications.map(n => this.createNotification(n)));
  }

  // Trigger notification when issue status changes
  static async notifyStatusChanged(issueId, oldStatus, newStatus, changedBy) {
    const issue = await Issue.findById(issueId).populate('studentId', 'name email');

    const notifications = [];

    // Notify student who reported the issue
    if (issue.studentId) {
      notifications.push({
        recipient: issue.studentId._id,
        sender: changedBy,
        type: 'STATUS_CHANGED',
        title: 'Issue Status Updated',
        message: `Your issue "${issue.title}" status changed from ${oldStatus} to ${newStatus}`,
        issueId: issueId,
        priority: 'medium',
        actionUrl: `/issues/${issueId}`
      });
    }

    // Notify caretaker if issue is resolved
    if (newStatus === 'resolved' && issue.assignedTo) {
      notifications.push({
        recipient: issue.assignedTo,
        sender: changedBy,
        type: 'STATUS_CHANGED',
        title: 'Issue Resolved',
        message: `Issue "${issue.title}" has been marked as resolved`,
        issueId: issueId,
        priority: 'low',
        actionUrl: `/issues/${issueId}`
      });
    }

    // Email Notifications Centralized
    try {
      const emailService = require('../utils/emailService');
      const adminEmail = process.env.ADMIN_EMAIL || 'inbasrees.23it@kongu.edu';

      // 1. Notify Student
      if (issue.studentId && issue.studentId.email) {
        emailService.sendIssueStatusChangeEmail(
          issue.studentId.email,
          issue.studentId.name,
          issue.title,
          oldStatus,
          newStatus
        ).catch(err => console.error('Failed to send status email to student:', err));
      }

      // 2. Notify Admin
      emailService.sendIssueStatusChangeEmail(
        adminEmail,
        'Admin',
        issue.title,
        oldStatus,
        newStatus
      ).catch(err => console.error('Failed to send status email to admin:', err));
    } catch (emailErr) {
      console.error('Email service error in notifyStatusChanged:', emailErr);
    }

    return Promise.all(notifications.map(n => this.createNotification(n)));
  }

  // Trigger notification when issue is assigned
  static async notifyIssueAssigned(issueId, assignedTo, assignedBy) {
    const issue = await Issue.findById(issueId).populate('studentId', 'name');
    const assignee = await User.findById(assignedTo);

    const notifications = [
      {
        recipient: assignedTo,
        sender: assignedBy,
        type: 'ISSUE_ASSIGNED',
        title: 'New Issue Assigned',
        message: `You have been assigned to resolve: ${issue.title}`,
        issueId: issueId,
        priority: 'high',
        actionUrl: `/issues/${issueId}`
      }
    ];

    // Also notify student that their issue has been assigned
    if (issue.studentId) {
      notifications.push({
        recipient: issue.studentId._id,
        sender: assignedBy,
        type: 'ISSUE_ASSIGNED',
        title: 'Issue Assigned',
        message: `Your issue "${issue.title}" has been assigned to ${assignee.name}`,
        issueId: issueId,
        priority: 'medium',
        actionUrl: `/issues/${issueId}`
      });
    }

    return Promise.all(notifications.map(n => this.createNotification(n)));
  }

  // Trigger notification when new comment is added
  static async notifyNewComment(issueId, commentBy, commentText) {
    console.log('🔔 notifyNewComment called:', { issueId, commentBy, commentText });

    const issue = await Issue.findById(issueId)
      .populate('studentId', 'name')
      .populate('assignedTo', 'name email role');
    const commenter = await User.findById(commentBy, 'name email role');

    const notifications = [];

    // Notify student if comment is from caretaker/admin
    if (issue.studentId && commenter.role !== 'student' && String(commentBy) !== String(issue.studentId._id)) {
      console.log('📨 Creating notification for student');
      notifications.push({
        recipient: issue.studentId._id,
        sender: commentBy,
        type: 'NEW_COMMENT',
        title: 'New Reply on Your Issue',
        message: `${commenter.name} replied on your issue: "${issue.title}"`,
        issueId: issueId,
        priority: 'medium',
        actionUrl: `/issues`
      });
    }

    // Notify caretakers if comment is from student
    if (commenter.role === 'student') {
      const hostelId = typeof issue.hostelId === 'object' ? issue.hostelId._id : issue.hostelId;
      const caretakers = await User.find({ role: 'caretaker', hostelId: hostelId }, '_id name');

      for (const caretaker of caretakers) {
        if (String(commentBy) !== String(caretaker._id)) {
          console.log(`📨 Creating notification for caretaker: ${caretaker.name}`);
          notifications.push({
            recipient: caretaker._id,
            sender: commentBy,
            type: 'NEW_COMMENT',
            title: 'Student Message on Issue',
            message: `${commenter.name} sent a message on: "${issue.title}"`,
            issueId: issueId,
            priority: 'high',
            actionUrl: `/issues`
          });
        }
      }
    }

    console.log('🔔 Total notifications to create:', notifications.length);
    if (notifications.length > 0) {
      return Promise.all(notifications.map(n => this.createNotification(n)));
    } else {
      console.log('⚠️ No notifications created');
      return [];
    }
  }

  // Trigger notification when new announcement is posted
  static async notifyAnnouncement(announcementId, authorId, hostelId, title) {
    console.log('📢 notifyAnnouncement called:', { announcementId, authorId, hostelId, title });

    // Find all students who should receive this announcement
    const studentQuery = { role: 'student' };
    if (hostelId) {
      studentQuery.hostelId = hostelId;
    }

    const students = await User.find(studentQuery, '_id');
    console.log(`📨 Found ${students.length} students to notify for announcement`);

    const notifications = students.map(student => ({
      recipient: student._id,
      sender: authorId,
      type: 'ANNOUNCEMENT',
      title: 'New Notice Posted',
      message: title,
      priority: 'high',
      actionUrl: '/announcements'
    }));

    if (notifications.length > 0) {
      return Promise.all(notifications.map(n => this.createNotification(n)));
    }

    return [];
  }

  // Trigger notification when student submits a request
  static async notifyRequestSubmitted(requestId, studentId, hostelId, type) {
    const student = await User.findById(studentId, 'name');
    const caretakers = await User.find({ role: 'caretaker', hostelId }, '_id');

    const notifications = caretakers.map(caretaker => ({
      recipient: caretaker._id,
      sender: studentId,
      type: 'REQUEST_SUBMITTED',
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Request`,
      message: `${student.name} has submitted a new ${type} request.`,
      requestId,
      hostelId,
      priority: 'medium',
      actionUrl: '/requests'
    }));

    return Promise.all(notifications.map(n => this.createNotification(n)));
  }

  // Trigger notification when request status is updated
  static async notifyRequestStatusChanged(requestId, studentId, caretakerId, status, type) {
    const notification = {
      recipient: studentId,
      sender: caretakerId,
      type: 'REQUEST_STATUS_CHANGED',
      title: `Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your ${type} request has been ${status}.`,
      requestId,
      priority: status === 'approved' ? 'medium' : 'high',
      actionUrl: '/requests'
    };

    return this.createNotification(notification);
  }

  // Get user notifications
  static async getUserNotifications(userId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const notifications = await Notification.find({ recipient: userId })
      .populate('sender', 'name email')
      .populate('issueId', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false
    });

    return {
      notifications,
      unreadCount,
      currentPage: page,
      totalPages: Math.ceil(await Notification.countDocuments({ recipient: userId }) / limit)
    };
  }

  // Mark notification as read
  static async markAsRead(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { isRead: true },
      { new: true }
    ).populate('sender', 'name email')
      .populate('issueId', 'title');

    if (notification) {
      // Send real-time update
      const io = getIO();
      io.to(`user_${userId}`).emit('notification_read', {
        notificationId: notification._id
      });
    }

    return notification;
  }

  // Mark all notifications as read for user
  static async markAllAsRead(userId) {
    const result = await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true }
    );

    // Send real-time update
    const io = getIO();
    io.to(`user_${userId}`).emit('all_notifications_read');

    return result;
  }

  // Delete notification
  static async deleteNotification(notificationId, userId) {
    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      recipient: userId
    });

    if (notification) {
      // Send real-time update
      const io = getIO();
      io.to(`user_${userId}`).emit('notification_deleted', {
        notificationId: notification._id
      });
    }

    return notification;
  }
}

module.exports = NotificationService;
