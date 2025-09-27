import { useState, useEffect, useCallback } from 'react';
import { notificationsApi } from '@/lib/api';
import { useAuth } from './useAuth';

interface Notification {
  id: number;
  type: 'comment_on_post' | 'like_on_post' | 'like_on_comment' | 'friend_request' | 'friend_accepted' | 'new_message' | 'post_rejected' | 'moderation_alert';
  actor: {
    id: number;
    username: string;
    display_name: string;
    avatar_url: string;
    role: string;
  } | null;
  post: number | null;
  comment: number | null;
  friend_request: number | null;
  conversation?: number | null;
  is_read: boolean;
  created_at: string;
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: number) => Promise<void>;
  bulkAction: (action: 'delete_all' | 'delete_read' | 'delete_unread' | 'mark_all_read') => Promise<{deleted?: number; marked_read?: number}>;
  refresh: () => void;
}

export const useNotifications = (): UseNotificationsReturn => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    // Only fetch notifications if user is authenticated
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: apiError } = await notificationsApi.getNotifications();
      
      if (apiError) {
        setError(apiError);
        return;
      }

      if (data) {
        setNotifications(data.results);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const markAsRead = async (notificationId: number) => {
    try {
      await notificationsApi.markAsRead(notificationId);
      setNotifications(prev => prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, is_read: true }
          : notification
      ));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(prev => prev.map(notification => 
        ({ ...notification, is_read: true })
      ));
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const deleteNotification = async (notificationId: number) => {
    try {
      await notificationsApi.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const bulkAction = async (action: 'delete_all' | 'delete_read' | 'delete_unread' | 'mark_all_read') => {
    try {
      const { data, error } = await notificationsApi.bulkAction(action);
      
      if (error) {
        throw new Error(error);
      }
      
      if (action === 'delete_all') {
        setNotifications([]);
      } else if (action === 'delete_read') {
        setNotifications(prev => prev.filter(notification => !notification.is_read));
      } else if (action === 'delete_unread') {
        setNotifications(prev => prev.filter(notification => notification.is_read));
      } else if (action === 'mark_all_read') {
        setNotifications(prev => prev.map(notification => 
          ({ ...notification, is_read: true })
        ));
      }
      
      return data || { deleted: 0, marked_read: 0 };
    } catch (err) {
      console.error('Failed to perform bulk action:', err);
      throw err;
    }
  };

  const refresh = () => {
    fetchNotifications();
  };

  useEffect(() => {
    fetchNotifications();
  }, [isAuthenticated]);

  // Poll for new notifications every 10 seconds
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      fetchNotifications();
    }, 15000); // Poll every 10 seconds

    return () => clearInterval(interval);
  }, [isAuthenticated, fetchNotifications]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    bulkAction,
    refresh,
  };
};
