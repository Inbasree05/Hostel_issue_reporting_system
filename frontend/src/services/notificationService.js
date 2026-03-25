import api from './api';
import { io } from 'socket.io-client';

class NotificationService {
  constructor() {
    this.socket = null;
    this.notifications = [];
    this.unreadCount = 0;
    this.listeners = new Map();
    this.isConnected = false;
  }

  // Initialize Socket.io connection
  initialize(token) {
    if (this.socket) {
      this.socket.disconnect();
    }

    this.socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Connected to notification server');
      this.isConnected = true;
      this.emit('connection_status', { connected: true });
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from notification server');
      this.isConnected = false;
      this.emit('connection_status', { connected: false });
    });

    this.socket.on('notification', (notification) => {
      console.log('New notification received:', notification);
      this.addNotification(notification);
      this.emit('new_notification', notification);
      
      // Show browser notification if permitted
      this.showBrowserNotification(notification);
    });

    this.socket.on('notification_read', (data) => {
      console.log('Notification marked as read:', data);
      this.updateNotificationReadStatus(data.notificationId);
      this.emit('notification_read', data);
    });

    this.socket.on('all_notifications_read', () => {
      console.log('All notifications marked as read');
      this.markAllAsReadLocally();
      this.emit('all_notifications_read');
    });

    this.socket.on('notification_deleted', (data) => {
      console.log('Notification deleted:', data);
      this.removeNotification(data.notificationId);
      this.emit('notification_deleted', data);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.emit('connection_status', { connected: false, error });
    });

    return this.socket;
  }

  // Event listener management
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data));
    }
  }

  // Add notification to local state
  addNotification(notification) {
    this.notifications.unshift(notification);
    this.unreadCount++;
    this.emit('notifications_updated', {
      notifications: [...this.notifications],
      unreadCount: this.unreadCount
    });
  }

  // Update notification read status locally
  updateNotificationReadStatus(notificationId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification && !notification.isRead) {
      notification.isRead = true;
      this.unreadCount--;
      this.emit('notifications_updated', {
        notifications: [...this.notifications],
        unreadCount: this.unreadCount
      });
    }
  }

  // Mark all notifications as read locally
  markAllAsReadLocally() {
    this.notifications.forEach(notification => {
      notification.isRead = true;
    });
    this.unreadCount = 0;
    this.emit('notifications_updated', {
      notifications: [...this.notifications],
      unreadCount: this.unreadCount
    });
  }

  // Remove notification from local state
  removeNotification(notificationId) {
    const index = this.notifications.findIndex(n => n.id === notificationId);
    if (index > -1) {
      const notification = this.notifications[index];
      if (!notification.isRead) {
        this.unreadCount--;
      }
      this.notifications.splice(index, 1);
      this.emit('notifications_updated', {
        notifications: [...this.notifications],
        unreadCount: this.unreadCount
      });
    }
  }

  // Show browser notification
  showBrowserNotification(notification) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: notification.id,
        requireInteraction: true
      });

      browserNotification.onclick = () => {
        window.focus();
        if (notification.actionUrl) {
          window.location.href = notification.actionUrl;
        }
        browserNotification.close();
      };

      // Auto-close after 5 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 5000);
    }
  }

  // Request notification permission
  async requestNotificationPermission() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      console.log('Notification permission:', permission);
      return permission;
    }
    return 'denied';
  }

  // API Methods
  async getNotifications(page = 1, limit = 20) {
    try {
      const response = await api.get(`/notifications?page=${page}&limit=${limit}`);
      const { notifications, unreadCount } = response.data.data;
      
      this.notifications = notifications;
      this.unreadCount = unreadCount;
      
      this.emit('notifications_updated', {
        notifications: [...this.notifications],
        unreadCount: this.unreadCount
      });
      
      return response.data.data;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  async getUnreadCount() {
    try {
      const response = await api.get('/notifications/unread-count');
      const { unreadCount } = response.data.data;
      this.unreadCount = unreadCount;
      this.emit('unread_count_updated', unreadCount);
      return unreadCount;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      throw error;
    }
  }

  async markAsRead(notificationId) {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      // Socket event will handle local update
      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async markAllAsRead() {
    try {
      await api.put('/notifications/mark-all-read');
      // Socket event will handle local update
      return true;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  async deleteNotification(notificationId) {
    try {
      await api.delete(`/notifications/${notificationId}`);
      // Socket event will handle local update
      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Socket event methods
  joinIssueRoom(issueId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join_issue', issueId);
    }
  }

  leaveIssueRoom(issueId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave_issue', issueId);
    }
  }

  sendTypingStart(issueId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_start', { issueId });
    }
  }

  sendTypingStop(issueId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_stop', { issueId });
    }
  }

  // Disconnect
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Get current state
  getNotifications() {
    return [...this.notifications];
  }

  getUnreadCount() {
    return this.unreadCount;
  }

  isSocketConnected() {
    return this.isConnected;
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService;
