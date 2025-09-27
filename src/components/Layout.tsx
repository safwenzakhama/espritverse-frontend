'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import FriendsSidebar from './FriendsSidebar';
import PeopleSearch from './PeopleSearch';
import { 
  Home, 
  Users, 
  Search, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X,
  MessageSquare,
  MessageCircle,
  Heart,
  UserPlus
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, isAuthenticated, isInitializing, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  // Redirect to login if not authenticated (but not during initialization or logout)
  useEffect(() => {
    if (!isInitializing && !isAuthenticated && !isLoggingOut) {
      // Only redirect if not already on login page or home page to prevent loops
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/') {
        // Preserve the current URL so we can redirect back after login
        const fullPath = window.location.pathname + window.location.search;
        router.push(`/login?redirect=${encodeURIComponent(fullPath)}`);
      }
      // If on login page or home page, don't redirect (prevents loops and allows landing page)
    }
  }, [isAuthenticated, isInitializing, isLoggingOut, router]);

  const handleLogout = () => {
    setIsLoggingOut(true);
    logout();
    // Force immediate redirect to home page
    router.replace('/');
    // Reset the logout flag after a short delay
    setTimeout(() => setIsLoggingOut(false), 1000);
  };

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Messages', href: '/dm', icon: MessageCircle },
    { name: 'Committee', href: '/feed/committee', icon: MessageSquare },
    { name: 'Club', href: '/feed/club', icon: Users },
    { name: 'Lost & Found', href: '/feed/lost-found', icon: Search },
    { name: 'Colocation', href: '/feed/colocation', icon: Home },
  ];

  // Show loading spinner while initializing auth state
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-esprit-red mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if not authenticated and not on login/home page
  if (!isAuthenticated && window.location.pathname !== '/login' && window.location.pathname !== '/') {
    return null;
  }

  // If on login page or home page, render the page content (handled by respective page components)
  if (!isAuthenticated && (window.location.pathname === '/login' || window.location.pathname === '/')) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-300 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-esprit-red rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <div className="text-2xl font-bold">
                <span className="text-black">Esprit</span>
                <span className="text-esprit-red">VERSE</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              {isAuthenticated && (
                <div className="relative">
                  <button
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className="relative p-2 text-gray-700 hover:text-esprit-red transition-colors"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-esprit-red text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {isNotificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                      <div className="p-4 border-b border-gray-200">
                        <div className="flex justify-between items-center">
                          <h3 className="font-semibold text-gray-900">Notifications</h3>
                          <button
                            onClick={markAllAsRead}
                            className="text-sm text-esprit-red hover:text-esprit-dark-red"
                          >
                            Mark all as read
                          </button>
                        </div>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-gray-500">
                            No notifications
                          </div>
                        ) : (
                          notifications.map((notification) => (
                            <div
                              key={notification.id}
                              className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                                !notification.is_read ? 'bg-blue-50' : ''
                              }`}
                              onClick={() => {
                                markAsRead(notification.id);
                                setIsNotificationsOpen(false);
                              }}
                            >
                              <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                  <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                                    {notification.type === 'like_on_post' && <Heart className="h-4 w-4 text-red-500" />}
                                    {notification.type === 'comment_on_post' && <MessageCircle className="h-4 w-4 text-blue-500" />}
                                    {notification.type === 'friend_request' && <UserPlus className="h-4 w-4 text-green-500" />}
                                    {notification.type === 'friend_accepted' && <UserPlus className="h-4 w-4 text-green-500" />}
                                    {notification.type === 'post_rejected' && <X className="h-4 w-4 text-red-500" />}
                                    {notification.type === 'moderation_alert' && <Bell className="h-4 w-4 text-yellow-500" />}
                                    {!['like_on_post', 'comment_on_post', 'friend_request', 'friend_accepted', 'post_rejected', 'moderation_alert'].includes(notification.type) && <Bell className="h-4 w-4 text-gray-500" />}
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm text-gray-900">
                                    {notification.actor ? (
                                      <>
                                        <span className="font-medium">{notification.actor.display_name || notification.actor.username}</span>
                                        {' '}
                                        {notification.type === 'like_on_post' && 'liked your post'}
                                        {notification.type === 'comment_on_post' && 'commented on your post'}
                                        {notification.type === 'friend_request' && 'sent you a friend request'}
                                        {notification.type === 'friend_accepted' && 'accepted your friend request'}
                                      </>
                                    ) : (
                                      <>
                                        {notification.type === 'post_rejected' && 'Your post was rejected by content moderation'}
                                        {notification.type === 'moderation_alert' && 'Content moderation alert'}
                                        {!['post_rejected', 'moderation_alert'].includes(notification.type) && 'System notification'}
                                      </>
                                    )}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {new Date(notification.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* User Menu */}
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <Link
                    href="/profile/me"
                    className="flex items-center space-x-2 text-gray-700 hover:text-esprit-red transition-colors"
                  >
              <img
                src={user?.avatar_url || '/default-avatar.svg'}
                alt={user?.display_name || 'User'}
                className="h-8 w-8 rounded-full"
              />
                    <span className="hidden sm:block">{user?.display_name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:block">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    href="/login"
                    className="text-gray-700 hover:text-esprit-red transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="bg-esprit-red text-white px-4 py-2 rounded-lg hover:bg-esprit-dark-red transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-700 hover:text-esprit-red transition-colors"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-2 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:text-esprit-red hover:bg-gray-50 rounded-lg transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Sidebar - Facebook style */}
              <div className="lg:col-span-3 space-y-4">
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="flex items-center space-x-3 mb-4">
                    <img
                      src={user?.avatar_url || '/default-avatar.svg'}
                      alt={user?.display_name || user?.username}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{user?.display_name || user?.username}</p>
                      <p className="text-sm text-gray-500">@{user?.username}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {navigation.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <item.icon className="h-5 w-5 text-gray-600" />
                        <span className="text-gray-700">{item.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Main Content */}
              <div className="lg:col-span-6">
                {children}
              </div>
              
              {/* Right Sidebar - Facebook style */}
              <div className="lg:col-span-3 space-y-4">
                <PeopleSearch />
                <FriendsSidebar />
              </div>
            </div>
        </main>

      {/* Click outside to close notifications */}
      {isNotificationsOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsNotificationsOpen(false)}
        />
      )}
    </div>
  );
}
