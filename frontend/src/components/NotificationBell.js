import React, { useState, useContext, useRef, useEffect } from 'react';
import { Bell, Check, Trash, Clock, MessageSquare, AlertCircle, UserCheck, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../services/notificationService';
import './NotificationBell.css';

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Initialize notification service
        const initializeNotifications = async () => {
            try {
                console.log('🔔 NotificationBell: Initializing notifications...');
                
                // Request notification permission
                await notificationService.requestNotificationPermission();
                
                // Load initial notifications
                setLoading(true);
                const data = await notificationService.getNotifications();
                console.log('🔔 NotificationBell: Initial notifications loaded:', data);
                
                // Handle different response structures
                if (data && data.notifications && Array.isArray(data.notifications)) {
                    setNotifications(data.notifications);
                    setUnreadCount(data.unreadCount || 0);
                } else if (data && Array.isArray(data)) {
                    // Handle case where API returns array directly
                    setNotifications(data);
                    setUnreadCount(data.filter(n => !n.isRead).length);
                } else {
                    console.warn('🔔 NotificationBell: Unexpected response format:', data);
                    setNotifications([]);
                    setUnreadCount(0);
                }
            } catch (error) {
                console.error('🔔 NotificationBell: Error initializing notifications:', error);
                setNotifications([]);
                setUnreadCount(0);
            } finally {
                setLoading(false);
            }
        };

        initializeNotifications();

        // Listen for real-time updates
        const handleNewNotification = (notification) => {
            console.log('🔔 NotificationBell: New notification received:', notification);
            if (notification && notification.id) {
                setNotifications(prev => [notification, ...prev]);
                setUnreadCount(prev => prev + 1);
            } else {
                console.warn('🔔 NotificationBell: Invalid notification received:', notification);
            }
        };

        const handleNotificationsUpdated = (data) => {
            console.log('🔔 NotificationBell: Notifications updated:', data);
            if (data && data.notifications && Array.isArray(data.notifications)) {
                setNotifications(data.notifications);
                setUnreadCount(data.unreadCount || 0);
            } else if (data && Array.isArray(data)) {
                // Handle case where API returns array directly
                setNotifications(data);
                setUnreadCount(data.filter(n => !n.isRead).length);
            } else {
                console.warn('🔔 NotificationBell: Invalid notifications update data:', data);
            }
        };

        const handleConnectionStatus = (status) => {
            console.log('🔔 NotificationBell: Connection status:', status);
        };

        console.log('🔔 NotificationBell: Setting up event listeners...');
        notificationService.on('new_notification', handleNewNotification);
        notificationService.on('notifications_updated', handleNotificationsUpdated);
        notificationService.on('connection_status', handleConnectionStatus);

        return () => {
            console.log('🔔 NotificationBell: Cleaning up event listeners...');
            notificationService.off('new_notification', handleNewNotification);
            notificationService.off('notifications_updated', handleNotificationsUpdated);
            notificationService.off('connection_status', handleConnectionStatus);
        };
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAsRead = async (notificationId) => {
        try {
            await notificationService.markAsRead(notificationId);
            // Real-time update will be handled by socket event
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            // Real-time update will be handled by socket event
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    const handleDeleteNotification = async (notificationId) => {
        try {
            await notificationService.deleteNotification(notificationId);
            // Real-time update will be handled by socket event
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    const handleNotificationClick = (notification) => {
        // Mark as read if unread
        if (!notification.isRead) {
            handleMarkAsRead(notification.id);
        }
        
        // Navigate to action URL if provided
        if (notification.actionUrl) {
            navigate(notification.actionUrl);
        }
        
        setIsOpen(false);
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'ISSUE_REPORTED':
                return <AlertCircle size={16} className="notification-icon issue" />;
            case 'STATUS_CHANGED':
                return <Settings size={16} className="notification-icon status" />;
            case 'NEW_COMMENT':
                return <MessageSquare size={16} className="notification-icon comment" />;
            case 'ISSUE_ASSIGNED':
                return <UserCheck size={16} className="notification-icon assigned" />;
            case 'ANNOUNCEMENT':
                return <Bell size={16} className="notification-icon announcement" />;
            default:
                return <Bell size={16} className="notification-icon default" />;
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

    return (
        <div className="notification-bell-container" ref={dropdownRef}>
            <button 
                className={`bell-button ${unreadCount > 0 ? 'has-notifications' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                title={`${unreadCount} unread notifications`}
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="notification-badge">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="notification-dropdown">
                    <div className="notification-header">
                        <h3>Notifications</h3>
                        <div className="header-actions">
                            {unreadCount > 0 && (
                                <button 
                                    onClick={handleMarkAllAsRead} 
                                    className="mark-all-read"
                                    title="Mark all as read"
                                >
                                    <Check size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                    
                    <div className="notification-list">
                        {loading ? (
                            <div className="loading-notifications">
                                <div className="spinner"></div>
                                <p>Loading notifications...</p>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="no-notifications">
                                <Bell size={32} className="empty-icon" />
                                <p>No notifications yet</p>
                                <small>You'll see notifications here when something happens</small>
                            </div>
                        ) : (
                            notifications.slice(0, 10).map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`notification-item ${notification.isRead ? 'read' : 'unread'} ${getPriorityClass(notification.priority)}`}
                                    onClick={() => handleNotificationClick(notification)}
                                >
                                    <div className="notification-icon-wrapper">
                                        {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="notification-content">
                                        <div className="notification-header-info">
                                            <p className="notification-title">{notification.title}</p>
                                            <span className="notification-time">
                                                <Clock size={12} />
                                                {formatTime(notification.createdAt)}
                                            </span>
                                        </div>
                                        <p className="notification-message">{notification.message}</p>
                                        {notification.sender && (
                                            <p className="notification-sender">
                                                From: {notification.sender.name}
                                            </p>
                                        )}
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
                                                <Check size={12} />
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
                                            <Trash size={12} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    
                    {notifications.length > 10 && (
                        <div className="notification-footer">
                            <button 
                                className="view-all-btn"
                                onClick={() => {
                                    navigate('/notifications');
                                    setIsOpen(false);
                                }}
                            >
                                View all notifications ({notifications.length})
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
