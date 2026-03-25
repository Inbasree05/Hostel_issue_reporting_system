import React, { createContext, useState, useEffect, useContext } from 'react';
import socket, { connectSocket, disconnectSocket } from '../services/socket';
import notificationService from '../services/notificationService';
import { AuthContext } from './AuthContext';
import axios from 'axios';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (user) {
            // Connect the simple issue-room socket (for new_comment / status_updated events)
            connectSocket(user.id || user._id);

            // Initialize the notification service with auth token so it connects
            // to the backend socket/index.js and joins the user_{id} personal room
            const token = localStorage.getItem('token');
            if (token) {
                notificationService.initialize(token);
            }

            fetchNotifications();

            // Listen for real-time notifications via the notification service socket
            const handleNewNotification = (notification) => {
                setNotifications((prev) => [notification, ...prev]);
                setUnreadCount((prev) => prev + 1);

                // Show browser notification if permitted
                if (Notification.permission === 'granted') {
                    new Notification(notification.title, { body: notification.message });
                }
            };

            notificationService.on('new_notification', handleNewNotification);

            // Also listen via the simple socket (backwards compat)
            socket.on('new_notification', (notification) => {
                setNotifications((prev) => [notification, ...prev]);
                setUnreadCount((prev) => prev + 1);
            });

            return () => {
                socket.off('new_notification');
                notificationService.off('new_notification', handleNewNotification);
                notificationService.disconnect();
                disconnectSocket();
            };
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const data = await notificationService.getNotifications();
            if (data && data.notifications) {
                setNotifications(data.notifications);
                setUnreadCount(data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const markAsRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications(notifications.map(n =>
                n._id === id || n.id === id ? { ...n, isRead: true } : n
            ));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    return (
        <NotificationContext.Provider value={{
            notifications,
            unreadCount,
            markAsRead,
            markAllAsRead
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
