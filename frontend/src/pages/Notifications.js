import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import notificationService from '../services/notificationService';
import { Bell, Check, Trash, Clock, MessageSquare, AlertCircle, UserCheck, Settings, Filter, Search } from 'lucide-react';
import './Notifications.css';

const Notifications = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterRead, setFilterRead] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedNotifications, setSelectedNotifications] = useState(new Set());

  useEffect(() => {
    loadNotifications();
  }, [currentPage, filterType, filterRead]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications(currentPage, 20);
      setNotifications(data.notifications);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId);
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      const promises = Array.from(selectedNotifications).map(id => 
        notificationService.deleteNotification(id)
      );
      await Promise.all(promises);
      setSelectedNotifications(new Set());
    } catch (error) {
      console.error('Error deleting selected notifications:', error);
    }
  };

  const handleMarkSelectedAsRead = async () => {
    try {
      const promises = Array.from(selectedNotifications).map(id => 
        notificationService.markAsRead(id)
      );
      await Promise.all(promises);
      setSelectedNotifications(new Set());
    } catch (error) {
      console.error('Error marking selected notifications as read:', error);
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  const handleSelectNotification = (notificationId) => {
    const newSelected = new Set(selectedNotifications);
    if (newSelected.has(notificationId)) {
      newSelected.delete(notificationId);
    } else {
      newSelected.add(notificationId);
    }
    setSelectedNotifications(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedNotifications.size === filteredNotifications.length) {
      setSelectedNotifications(new Set());
    } else {
      setSelectedNotifications(new Set(filteredNotifications.map(n => n.id)));
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'ISSUE_REPORTED':
        return <AlertCircle size={20} className="notification-icon issue" />;
      case 'STATUS_CHANGED':
        return <Settings size={20} className="notification-icon status" />;
      case 'NEW_COMMENT':
        return <MessageSquare size={20} className="notification-icon comment" />;
      case 'ISSUE_ASSIGNED':
        return <UserCheck size={20} className="notification-icon assigned" />;
      case 'ANNOUNCEMENT':
        return <Bell size={20} className="notification-icon announcement" />;
      default:
        return <Bell size={20} className="notification-icon default" />;
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'priority-urgent';
      case 'high':
        return 'priority-high';
      case 'medium':
        return 'priority-medium';
      case 'low':
        return 'priority-low';
      default:
        return 'priority-medium';
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} days ago`;
    
    return time.toLocaleDateString();
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || notification.type === filterType;
    const matchesRead = filterRead === 'all' || 
                       (filterRead === 'read' && notification.isRead) ||
                       (filterRead === 'unread' && !notification.isRead);
    
    return matchesSearch && matchesType && matchesRead;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="notifications-page">
      <header className="notifications-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Notifications</h1>
            <p className="header-subtitle">
              {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          <div className="header-actions">
            {unreadCount > 0 && (
              <button onClick={handleMarkAllAsRead} className="btn btn-primary">
                <Check size={16} />
                Mark All as Read
              </button>
            )}
            {selectedNotifications.size > 0 && (
              <div className="bulk-actions">
                <button onClick={handleMarkSelectedAsRead} className="btn btn-secondary">
                  <Check size={16} />
                  Mark Selected as Read
                </button>
                <button onClick={handleDeleteSelected} className="btn btn-danger">
                  <Trash size={16} />
                  Delete Selected
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="notifications-filters">
        <div className="filter-left">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-dropdown">
            <Filter size={18} className="filter-icon" />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select">
              <option value="all">All Types</option>
              <option value="ISSUE_REPORTED">Issue Reported</option>
              <option value="STATUS_CHANGED">Status Changed</option>
              <option value="NEW_COMMENT">New Comment</option>
              <option value="ISSUE_ASSIGNED">Issue Assigned</option>
              <option value="ANNOUNCEMENT">Announcement</option>
            </select>
          </div>
          
          <div className="filter-dropdown">
            <select value={filterRead} onChange={(e) => setFilterRead(e.target.value)} className="filter-select">
              <option value="all">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>
        </div>
        
        <div className="filter-right">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={selectedNotifications.size === filteredNotifications.length && filteredNotifications.length > 0}
              onChange={handleSelectAll}
              className="checkbox"
            />
            Select All
          </label>
        </div>
      </div>

      <div className="notifications-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={48} className="empty-icon" />
            <h3>No notifications found</h3>
            <p>
              {searchTerm || filterType !== 'all' || filterRead !== 'all'
                ? 'Try adjusting your filters'
                : 'You\'re all caught up! No notifications to show.'}
            </p>
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${notification.isRead ? 'read' : 'unread'} ${getPriorityClass(notification.priority)}`}
              >
                <div className="notification-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedNotifications.has(notification.id)}
                    onChange={() => handleSelectNotification(notification.id)}
                    className="checkbox"
                  />
                </div>
                
                <div className="notification-icon-wrapper">
                  {getNotificationIcon(notification.type)}
                </div>
                
                <div 
                  className="notification-content"
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-header-info">
                    <h4 className="notification-title">{notification.title}</h4>
                    <div className="notification-meta">
                      <span className="notification-time">
                        <Clock size={14} />
                        {formatTime(notification.createdAt)}
                      </span>
                      {notification.sender && (
                        <span className="notification-sender">
                          From: {notification.sender.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="notification-message">{notification.message}</p>
                </div>
                
                <div className="notification-actions">
                  {!notification.isRead && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkAsRead(notification.id);
                      }}
                      className="action-btn mark-read"
                      title="Mark as read"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNotification(notification.id);
                    }}
                    className="action-btn delete"
                    title="Delete notification"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Notifications;
