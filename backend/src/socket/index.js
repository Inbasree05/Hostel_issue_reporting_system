const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Socket.io authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      // Handle demo tokens
      if (token.startsWith('demo-token-')) {
        const parts = token.replace('demo-token-', '').split(':');
        const [email, password, role] = parts;
        
        // Create demo user object
        const demoUser = {
          _id: `demo_${role}_${email}`,
          email: email,
          role: role,
          name: role === 'admin' ? 'Demo Admin' : role === 'caretaker' ? 'Demo Caretaker' : 'Demo Student',
          isDemo: true
        };
        
        socket.user = demoUser;
        return next();
      }

      // Handle JWT tokens
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.user._id})`);

    // Join user to their personal room
    socket.join(`user_${socket.user._id}`);

    // Join hostel room if user is caretaker or admin
    if (socket.user.hostelId) {
      socket.join(`hostel_${socket.user.hostelId}`);
      console.log(`User ${socket.user.name} joined hostel_${socket.user.hostelId}`);
    }

    // Join admin room if user is admin
    if (socket.user.role === 'admin') {
      socket.join('admin_room');
      console.log(`Admin ${socket.user.name} joined admin room`);
    }

    // Handle joining specific issue room
    socket.on('join_issue', (issueId) => {
      socket.join(`issue_${issueId}`);
      console.log(`User ${socket.user.name} joined issue_${issueId}`);
    });

    // Handle leaving issue room
    socket.on('leave_issue', (issueId) => {
      socket.leave(`issue_${issueId}`);
      console.log(`User ${socket.user.name} left issue_${issueId}`);
    });

    // Handle real-time issue updates
    socket.on('issue_update', (data) => {
      socket.to(`issue_${data.issueId}`).emit('issue_updated', {
        issueId: data.issueId,
        update: data.update,
        updatedBy: socket.user
      });
    });

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      socket.to(`issue_${data.issueId}`).emit('user_typing', {
        userId: socket.user._id,
        userName: socket.user.name,
        issueId: data.issueId
      });
    });

    socket.on('typing_stop', (data) => {
      socket.to(`issue_${data.issueId}`).emit('user_stop_typing', {
        userId: socket.user._id,
        issueId: data.issueId
      });
    });

    // Handle online status
    socket.on('user_online', () => {
      socket.broadcast.emit('user_status_update', {
        userId: socket.user._id,
        status: 'online',
        lastSeen: new Date()
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name} (${socket.user._id})`);
      
      // Notify other users about offline status
      socket.broadcast.emit('user_status_update', {
        userId: socket.user._id,
        status: 'offline',
        lastSeen: new Date()
      });
    });

    // Handle notification read status
    socket.on('mark_notification_read', async (notificationId) => {
      try {
        const NotificationService = require('../services/notificationService');
        await NotificationService.markAsRead(notificationId, socket.user._id);
      } catch (error) {
        console.error('Error marking notification as read:', error);
        socket.emit('error', { message: 'Failed to mark notification as read' });
      }
    });

    // Handle mark all notifications as read
    socket.on('mark_all_notifications_read', async () => {
      try {
        const NotificationService = require('../services/notificationService');
        await NotificationService.markAllAsRead(socket.user._id);
      } catch (error) {
        console.error('Error marking all notifications as read:', error);
        socket.emit('error', { message: 'Failed to mark all notifications as read' });
      }
    });

    // Handle notification deletion
    socket.on('delete_notification', async (notificationId) => {
      try {
        const NotificationService = require('../services/notificationService');
        await NotificationService.deleteNotification(notificationId, socket.user._id);
      } catch (error) {
        console.error('Error deleting notification:', error);
        socket.emit('error', { message: 'Failed to delete notification' });
      }
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = {
  initializeSocket,
  getIO,
  io: () => io
};
