'use client';

import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { 
  Bell, Check, X, User, Heart, MessageSquare, UserPlus, ArrowLeft, Filter, 
  Trash2, Settings, MoreVertical, CheckCircle, AlertCircle, Clock, Eye, EyeOff, MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

type NotificationType = 'comment_on_post' | 'like_on_post' | 'like_on_comment' | 'friend_request' | 'friend_accepted' | 'new_message' | 'post_rejected' | 'moderation_alert';

export default function NotificationsPage() {
  const { user } = useAuth();
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification,
    bulkAction,
    isLoading, 
    error, 
    refresh 
  } = useNotifications();
  const [filter, setFilter] = useState<NotificationType | 'all'>('all');
  const [markingAsRead, setMarkingAsRead] = useState<Set<number>>(new Set());
  const [deleting, setDeleting] = useState<Set<number>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handleMarkAsRead = async (notificationId: number) => {
    setMarkingAsRead(prev => new Set(prev).add(notificationId));
    
    try {
      await markAsRead(notificationId);
      // The markAsRead function already updates the notifications list
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    } finally {
      setMarkingAsRead(prev => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      // The markAllAsRead function already updates the notifications list
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const handleDeleteNotification = async (notificationId: number) => {
    setDeleting(prev => new Set(prev).add(notificationId));
    
    try {
      await deleteNotification(notificationId);
      // The deleteNotification function already updates the notifications list
    } catch (err) {
      console.error('Failed to delete notification:', err);
    } finally {
      setDeleting(prev => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  const handleBulkAction = async (action: 'delete_all' | 'delete_read' | 'delete_unread' | 'mark_all_read') => {
    const confirmMessage = {
      delete_all: 'Are you sure you want to delete ALL notifications? This action cannot be undone.',
      delete_read: 'Are you sure you want to delete all READ notifications?',
      delete_unread: 'Are you sure you want to delete all UNREAD notifications?',
      mark_all_read: 'Are you sure you want to mark all notifications as read?'
    };

    if (!confirm(confirmMessage[action])) {
      return;
    }

    try {
      await bulkAction(action);
      // The bulkAction function already updates the notifications list
    } catch (err) {
      console.error('Failed to perform bulk action:', err);
    }
  };

  // Filter notifications based on selected filter
  const filteredNotifications = notifications.filter(notification => 
    filter === 'all' || notification.type === filter
  );

  // Group notifications by date
  const groupedNotifications = filteredNotifications.reduce((groups, notification) => {
    const date = new Date(notification.created_at).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(notification);
    return groups;
  }, {} as Record<string, typeof notifications>);

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'friend_request':
        return <UserPlus className="h-5 w-5 text-blue-500" />;
      case 'friend_accepted':
        return <User className="h-5 w-5 text-green-500" />;
      case 'like_on_post':
      case 'like_on_comment':
        return <Heart className="h-5 w-5 text-red-500" />;
      case 'comment_on_post':
        return <MessageSquare className="h-5 w-5 text-purple-500" />;
      case 'new_message':
        return <MessageCircle className="h-5 w-5 text-blue-600" />;
      case 'post_rejected':
        return <X className="h-5 w-5 text-red-500" />;
      case 'moderation_alert':
        return <Bell className="h-5 w-5 text-yellow-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const getNotificationMessage = (notification: any) => {
    const actorName = notification.actor ? (notification.actor.display_name || notification.actor.username) : null;
    
    switch (notification.type) {
      case 'friend_request':
        return `${actorName} sent you a friend request`;
      case 'friend_accepted':
        return `${actorName} accepted your friend request`;
      case 'like_on_post':
        return `${actorName} liked your post`;
      case 'like_on_comment':
        return `${actorName} liked your comment`;
      case 'comment_on_post':
        return `${actorName} commented on your post`;
      case 'new_message':
        return `${actorName} sent you a message`;
      case 'post_rejected':
        return 'Your post was rejected by content moderation';
      case 'moderation_alert':
        return 'Content moderation alert';
      default:
        return actorName ? `${actorName} interacted with your content` : 'System notification';
    }
  };

  const getNotificationAction = (notification: any) => {
    switch (notification.type) {
      case 'friend_request':
        return (
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View Request
          </Link>
        );
      case 'friend_accepted':
        return (
          <Link
            href={`/profile/${notification.actor.username}`}
            className="text-green-600 hover:text-green-800 text-sm font-medium"
          >
            View Profile
          </Link>
        );
      case 'like_on_post':
      case 'comment_on_post':
        return notification.post ? (
          <Link
            href={`/posts/${notification.post}`}
            className="text-purple-600 hover:text-purple-800 text-sm font-medium"
          >
            View Post
          </Link>
        ) : null;
      case 'like_on_comment':
        return notification.comment ? (
          <Link
            href={`/posts/${notification.post}`}
            className="text-purple-600 hover:text-purple-800 text-sm font-medium"
          >
            View Comment
          </Link>
        ) : null;
      case 'new_message':
        return (
          <Link
            href="/dm"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View Messages
          </Link>
        );
      default:
        return null;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <Link 
                href="/"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Back to Home"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
                <p className="text-gray-600">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {notifications.length > 0 && (
                <button
                  onClick={() => setShowBulkActions(!showBulkActions)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium flex items-center space-x-2"
                >
                  <MoreVertical className="h-4 w-4" />
                  <span>Manage</span>
                </button>
              )}
              
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="px-4 py-2 bg-esprit-red text-white rounded-lg hover:bg-esprit-dark-red transition-colors text-sm font-medium flex items-center space-x-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Mark All Read</span>
                </button>
              )}
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as NotificationType | 'all')}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-esprit-red focus:border-transparent text-sm"
            >
              <option value="all">All Notifications</option>
              <option value="friend_request">Friend Requests</option>
              <option value="friend_accepted">Friend Accepted</option>
              <option value="like_on_post">Post Likes</option>
              <option value="like_on_comment">Comment Likes</option>
              <option value="comment_on_post">Comments</option>
              <option value="new_message">Messages</option>
            </select>
          </div>

          {/* Bulk Actions Panel */}
          {showBulkActions && (
            <div className="mt-4 bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Settings className="h-5 w-5 mr-2 text-esprit-red" />
                Bulk Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  onClick={() => handleBulkAction('mark_all_read')}
                  className="p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Mark All Read</span>
                </button>
                <button
                  onClick={() => handleBulkAction('delete_read')}
                  className="p-3 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                >
                  <Eye className="h-4 w-4" />
                  <span>Delete Read</span>
                </button>
                <button
                  onClick={() => handleBulkAction('delete_unread')}
                  className="p-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                >
                  <EyeOff className="h-4 w-4" />
                  <span>Delete Unread</span>
                </button>
                <button
                  onClick={() => handleBulkAction('delete_all')}
                  className="p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete All</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
            <button
              onClick={refresh}
              className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                <div className="flex items-start space-x-4">
                  <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredNotifications.length > 0 ? (
          /* Notifications List */
          <div className="space-y-6">
            {Object.entries(groupedNotifications).map(([date, dayNotifications]) => (
              <div key={date}>
                <h3 className="text-sm font-medium text-gray-500 mb-4 px-2">
                  {date === new Date().toDateString() ? 'Today' : 
                   date === new Date(Date.now() - 86400000).toDateString() ? 'Yesterday' : 
                   new Date(date).toLocaleDateString()}
                </h3>
                <div className="space-y-3">
                  {dayNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-all ${
                        !notification.is_read ? 'border-l-4 border-l-esprit-red' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          {notification.actor ? (
                            <img
                              src={notification.actor.avatar_url || '/default-avatar.svg'}
                              alt={notification.actor.display_name || notification.actor.username}
                              className="h-10 w-10 rounded-full border-2 border-gray-200"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full border-2 border-gray-200 bg-gray-100 flex items-center justify-center">
                              {getNotificationIcon(notification.type)}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                {getNotificationIcon(notification.type)}
                                <p className="text-sm font-medium text-gray-900">
                                  {getNotificationMessage(notification)}
                                </p>
                              </div>
                              <p className="text-xs text-gray-500">
                                {formatTimeAgo(notification.created_at)}
                              </p>
                            </div>
                            
                            <div className="flex items-center space-x-2 ml-4">
                              {getNotificationAction(notification)}
                              {!notification.is_read && (
                                <button
                                  onClick={() => handleMarkAsRead(notification.id)}
                                  disabled={markingAsRead.has(notification.id)}
                                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
                                  title="Mark as read"
                                >
                                  {markingAsRead.has(notification.id) ? (
                                    <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <Check className="h-4 w-4" />
                                  )}
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteNotification(notification.id)}
                                disabled={deleting.has(notification.id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                                title="Delete notification"
                              >
                                {deleting.has(notification.id) ? (
                                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* No Notifications */
          <div className="text-center py-12">
            <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'all' ? 'No notifications yet' : `No ${filter.replace('_', ' ')} notifications`}
            </h3>
            <p className="text-gray-500">
              {filter === 'all' 
                ? 'You\'ll see notifications here when people interact with your content'
                : `You don't have any ${filter.replace('_', ' ')} notifications yet`
              }
            </p>
            {filter !== 'all' && (
              <button
                onClick={() => setFilter('all')}
                className="mt-4 text-esprit-red hover:text-esprit-dark-red font-medium"
              >
                View all notifications
              </button>
            )}
          </div>
        )}

        {/* Stats */}
        {notifications.length > 0 && (
          <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Notification Overview</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">{unreadCount}</div>
                <div className="text-xs text-gray-600">Unread</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">
                  {notifications.filter(n => n.type === 'friend_request').length}
                </div>
                <div className="text-xs text-gray-600">Friend Requests</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">
                  {notifications.filter(n => n.type === 'like_on_post' || n.type === 'like_on_comment').length}
                </div>
                <div className="text-xs text-gray-600">Total Likes</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">
                  {notifications.filter(n => n.type === 'comment_on_post').length}
                </div>
                <div className="text-xs text-gray-600">Comments</div>
              </div>
            </div>
            
            {/* Additional Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">
                  {notifications.filter(n => n.type === 'new_message').length}
                </div>
                <div className="text-xs text-gray-600">Messages</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">
                  {notifications.filter(n => n.type === 'friend_accepted').length}
                </div>
                <div className="text-xs text-gray-600">Friends Added</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">
                  {notifications.filter(n => n.is_read).length}
                </div>
                <div className="text-xs text-gray-600">Read</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-esprit-red">{notifications.length}</div>
                <div className="text-xs text-gray-600">Total</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
