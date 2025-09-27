'use client';

import { useAuth } from '@/hooks/useAuth';
import { useFeed } from '@/hooks/useFeed';
import { useNotifications } from '@/hooks/useNotifications';
import { useFriends } from '@/hooks/useFriends';
import PostCard from '@/components/PostCard';
import CreatePost from '@/components/CreatePost';
import PeopleSearch from '@/components/PeopleSearch';
import { Users, Bell, MessageSquare, Calendar, BookOpen, MapPin, Search } from 'lucide-react';
import Link from 'next/link';

export default function HomeDashboard() {
  const { user } = useAuth();
  const { posts, isLoading, error, likePost, unlikePost, refresh } = useFeed('committee');
  const { notifications, unreadCount } = useNotifications();
  const { friends, friendRequests, sentRequests, acceptFriendRequest, declineFriendRequest, refresh: refreshFriends } = useFriends();
  
  // Debug logging
  console.log('HomeDashboard: friendRequests (received):', friendRequests);
  console.log('HomeDashboard: sentRequests:', sentRequests);
  console.log('HomeDashboard: Current user:', user?.username);
  if (friendRequests.length > 0) {
    console.log('HomeDashboard: First received request details:', {
      id: friendRequests[0].id,
      sender: friendRequests[0].sender.username,
      receiver: friendRequests[0].receiver.username,
      status: friendRequests[0].status
    });
  }

  const handlePostDeleted = (postId: number) => {
    // Refresh the feed to update all UI elements
    refresh();
  };

  const handleAcceptRequest = async (requestId: number) => {
    try {
      await acceptFriendRequest(requestId);
      // Refresh friends data to update all UI elements
      refreshFriends();
    } catch (error) {
      console.error('Failed to accept friend request:', error);
    }
  };

  const handleDeclineRequest = async (requestId: number) => {
    try {
      await declineFriendRequest(requestId);
      // Refresh friends data to update all UI elements
      refreshFriends();
    } catch (error) {
      console.error('Failed to decline friend request:', error);
    }
  };

  const quickActions = [
    {
      title: 'Committee',
      description: 'Official announcements',
      icon: BookOpen,
      href: '/feed/committee',
      color: 'bg-blue-500',
    },
    {
      title: 'Clubs',
      description: 'Student activities',
      icon: Users,
      href: '/feed/club',
      color: 'bg-green-500',
    },
    {
      title: 'Lost & Found',
      description: 'Campus items',
      icon: Search,
      href: '/feed/lost-found',
      color: 'bg-yellow-500',
    },
    {
      title: 'Colocation',
      description: 'Find roommates',
      icon: MapPin,
      href: '/feed/colocation',
      color: 'bg-purple-500',
    },
  ];

  const recentNotifications = notifications.slice(0, 3);
  const recentFriends = friends.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Welcome Section */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h1 className="font-bold text-gray-900 mb-2 text-lg">
                Welcome back, {user?.display_name || user?.username}! 👋
              </h1>
              <p className="text-sm text-gray-600">
                Stay connected with your ESPRIT community. Share updates, discover events, and connect with fellow students.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900 text-lg">Quick Actions</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {quickActions.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group p-3 rounded-lg border border-gray-200 hover:border-esprit-red hover:shadow-md transition-all duration-300 bg-white hover:bg-gray-50 flex flex-col text-center"
                  >
                    <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform shadow-sm mx-auto`}>
                      <action.icon className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-800 group-hover:text-esprit-red transition-colors text-sm mb-1">
                      {action.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-tight">{action.description}</p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Create Post */}
            <CreatePost 
              section="committee" 
              onPostCreated={refresh}
            />

          {/* Recent Posts */}

        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-8">
        {/* People Search */}
        <PeopleSearch onFriendRequestSent={refreshFriends} />

        {/* Notifications */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 flex items-center text-lg">
              <Bell className="h-5 w-5 mr-2 text-esprit-red" />
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 bg-esprit-red text-white text-xs rounded-full px-2 py-1 font-medium">
                  {unreadCount}
                </span>
              )}
            </h3>
            <Link 
              href="/notifications" 
              className="text-esprit-red hover:text-esprit-dark-red text-sm font-medium px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
            >
              View All
            </Link>
          </div>

          {recentNotifications.length > 0 ? (
            <div className="space-y-4">
              {recentNotifications.map((notification) => (
                <div key={notification.id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-gray-900 font-medium text-sm">
                    {notification.type.replace(/_/g, ' ')}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(notification.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <Bell className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No notifications yet</p>
            </div>
          )}
        </div>

        {/* Friends */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 flex items-center text-lg">
              <Users className="h-5 w-5 mr-2 text-esprit-red" />
              Friends
            </h3>
            <Link 
              href="/friends" 
              className="text-esprit-red hover:text-esprit-dark-red text-sm font-medium px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
            >
              View All
            </Link>
          </div>

          {recentFriends.length > 0 ? (
            <div className="space-y-4">
              {recentFriends.map((friend) => (
                <div key={friend.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <img
                    src={friend.avatar_url || '/default-avatar.svg'}
                    alt={friend.display_name || friend.username}
                    className="h-10 w-10 rounded-full border-2 border-gray-200"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {friend.display_name || friend.username}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">{friend.role}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No friends yet</p>
            </div>
          )}
        </div>

        {/* Friend Requests (Received) */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 flex items-center text-lg">
              <Users className="h-5 w-5 mr-2 text-esprit-red" />
              Friend Requests
              {friendRequests.length > 0 && (
                <span className="ml-2 bg-esprit-red text-white text-xs rounded-full px-2 py-1 font-medium">
                  {friendRequests.length}
                </span>
              )}
            </h3>
          </div>

          {friendRequests.length > 0 ? (
            <div className="space-y-3">
              {friendRequests.slice(0, 3).map((request) => (
                <div key={request.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <img
                    src={request.sender.avatar_url || '/default-avatar.svg'}
                    alt={request.sender.display_name || request.sender.username}
                    className="h-8 w-8 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {request.sender.display_name || request.sender.username}
                    </p>
                    <p className="text-xs text-gray-500">@{request.sender.username}</p>
                  </div>
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => handleAcceptRequest(request.id)}
                      className="text-green-600 hover:text-green-700 p-1 hover:bg-green-50 rounded transition-colors"
                      title="Accept"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleDeclineRequest(request.id)}
                      className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors"
                      title="Decline"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
              {friendRequests.length > 3 && (
                <p className="text-xs text-gray-500 text-center">
                  +{friendRequests.length - 3} more requests
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No friend requests</p>
            </div>
          )}
        </div>

        {/* Sent Requests */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 flex items-center text-lg">
              <Users className="h-5 w-5 mr-2 text-esprit-red" />
              Sent Requests
            </h3>
          </div>

          {sentRequests.length > 0 ? (
            <div className="space-y-3">
              {sentRequests.slice(0, 3).map((request) => (
                <div key={request.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <img
                    src={request.receiver.avatar_url || '/default-avatar.svg'}
                    alt={request.receiver.display_name || request.receiver.username}
                    className="h-8 w-8 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {request.receiver.display_name || request.receiver.username}
                    </p>
                    <p className="text-xs text-gray-500">@{request.receiver.username}</p>
                  </div>
                  <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full">
                    Pending
                  </span>
                </div>
              ))}
              {sentRequests.length > 3 && (
                <p className="text-xs text-gray-500 text-center">
                  +{sentRequests.length - 3} more pending
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No pending requests</p>
            </div>
          )}
        </div>

        </div>
      </div>
    </div>
  );
}
