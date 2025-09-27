'use client';

import { useAuth } from '@/hooks/useAuth';
import { useFriends } from '@/hooks/useFriends';
import { useDM } from '@/hooks/useDM';
import { Users, UserMinus, Search, ArrowLeft, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function FriendsPage() {
  const { user } = useAuth();
  const { friends, isLoading, error, unfriend, refresh } = useFriends();
  const { openConversation } = useDM();
  const [searchQuery, setSearchQuery] = useState('');
  const [unfriending, setUnfriending] = useState<Set<number>>(new Set());

  const handleUnfriend = async (friendId: number, friendName: string) => {
    if (!confirm(`Are you sure you want to unfriend ${friendName}?`)) {
      return;
    }

    setUnfriending(prev => new Set(prev).add(friendId));
    
    try {
      await unfriend(friendId);
      // The unfriend function already updates the friends list
    } catch (err) {
      console.error('Failed to unfriend:', err);
      alert('Failed to unfriend. Please try again.');
    } finally {
      setUnfriending(prev => {
        const newSet = new Set(prev);
        newSet.delete(friendId);
        return newSet;
      });
    }
  };

  const handleSendMessage = async (friendId: number) => {
    try {
      const conversation = await openConversation(friendId);
      if (conversation) {
        // Navigate to DM page with the conversation
        window.location.href = '/dm';
      }
    } catch (err) {
      console.error('Failed to open conversation:', err);
      alert('Failed to start conversation. Please try again.');
    }
  };

  // Filter friends based on search query
  const filteredFriends = friends.filter(friend => 
    friend.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    friend.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
                <h1 className="text-2xl font-bold text-gray-900">Friends</h1>
                <p className="text-gray-600">
                  {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
                </p>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search friends..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-esprit-red focus:border-transparent"
            />
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
          </div>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredFriends.length > 0 ? (
          /* Friends Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFriends.map((friend) => (
              <div key={friend.id} className="bg-white rounded-xl border border-gray-200 p-8 hover:shadow-md transition-shadow min-h-[200px] w-full md:w-[350px]">
                <div className="flex items-center space-x-4 mb-6">
                  <img
                    src={friend.avatar_url || '/default-avatar.svg'}
                    alt={friend.display_name || friend.username}
                    className="h-16 w-16 rounded-full border-2 border-gray-200"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate text-lg">
                      {friend.display_name || friend.username}
                    </h3>
                    <p className="text-sm text-gray-500">@{friend.username}</p>
                    <p className="text-xs text-gray-400 capitalize">{friend.role}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {/* Primary Actions Row */}
                  <div className="flex space-x-2">
                    <Link
                      href={`/profile/${friend.username}`}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-center"
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => handleSendMessage(friend.id)}
                      className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Message</span>
                    </button>
                  </div>
                  
                  {/* Unfriend Button */}
                  <button
                    onClick={() => handleUnfriend(friend.id, friend.display_name || friend.username)}
                    disabled={unfriending.has(friend.id)}
                    className="w-full bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {unfriending.has(friend.id) ? (
                      <>
                        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        <span>Unfriending...</span>
                      </>
                    ) : (
                      <>
                        <UserMinus className="h-4 w-4" />
                        <span>Unfriend</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : searchQuery ? (
          /* No Search Results */
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No friends found</h3>
            <p className="text-gray-500">
              No friends match your search for "{searchQuery}"
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-4 text-esprit-red hover:text-esprit-dark-red font-medium"
            >
              Clear search
            </button>
          </div>
        ) : (
          /* No Friends */
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No friends yet</h3>
            <p className="text-gray-500 mb-6">
              Start connecting with people to build your network
            </p>
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 bg-esprit-red text-white rounded-lg hover:bg-esprit-dark-red transition-colors"
            >
              <Search className="h-4 w-4 mr-2" />
              Find People
            </Link>
          </div>
        )}

        {/* Stats */}
        {friends.length > 0 && (
          <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Friends Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-esprit-red">{friends.length}</div>
                <div className="text-sm text-gray-600">Total Friends</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-esprit-red">
                  {friends.filter(f => f.role === 'student').length}
                </div>
                <div className="text-sm text-gray-600">Students</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-esprit-red">
                  {friends.filter(f => f.role !== 'student').length}
                </div>
                <div className="text-sm text-gray-600">Others</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
