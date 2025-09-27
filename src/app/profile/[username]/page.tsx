'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { usersApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useFeed } from '@/hooks/useFeed';
import { useFriends } from '@/hooks/useFriends';
import { useDM } from '@/hooks/useDM';
import PostCard from '@/components/PostCard';
import CreatePost from '@/components/CreatePost';
import { UserPlus, MessageSquare, Calendar, MapPin, Mail, MessageCircle } from 'lucide-react';

interface Profile {
  id: number;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  role: string;
}

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user: currentUser } = useAuth();
  const { 
    friends, 
    friendRequests, 
    sentRequests, 
    sendFriendRequest, 
    acceptFriendRequest, 
    declineFriendRequest,
    cancelFriendRequest,
    refresh: refreshFriends 
  } = useFriends();
  
  const { openConversation } = useDM();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSendingRequest, setIsSendingRequest] = useState(false);

  // Get profile posts (only when profile is loaded)
  const { posts, isLoading: postsLoading, likePost, unlikePost, refresh } = useFeed('profile', profile?.id);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data, error: apiError } = await usersApi.getProfile(username);
        
        if (apiError) {
          setError(apiError);
          return;
        }

        setProfile(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    if (username) {
      fetchProfile();
    }
  }, [username]);

  const handleSendFriendRequest = async () => {
    if (!profile) return;

    setIsSendingRequest(true);
    try {
      await sendFriendRequest(profile.id);
      // Refresh friends data to update all UI elements
      refreshFriends();
    } catch (err) {
      console.error('Failed to send friend request:', err);
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleCancelFriendRequest = async () => {
    if (!profile) return;

    // Find the sent request for this user
    const sentRequest = sentRequests.find(request => request.receiver.id === profile.id);
    if (!sentRequest) {
      console.log('No sent request found for user:', profile.id);
      console.log('Available sent requests:', sentRequests);
      return;
    }

    console.log('Attempting to cancel request:', sentRequest.id, 'for user:', profile.username);
    setIsSendingRequest(true);
    try {
      await cancelFriendRequest(sentRequest.id);
      // Refresh the entire page to update all UI elements
      window.location.reload();
    } catch (err) {
      console.error('Failed to cancel friend request:', err);
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleAcceptFriendRequest = async () => {
    if (!profile) return;

    // Find the received request from this user
    const receivedRequest = friendRequests.find(request => request.sender.id === profile.id);
    if (!receivedRequest) {
      console.log('No received request found from user:', profile.id);
      return;
    }

    console.log('Attempting to accept request:', receivedRequest.id, 'from user:', profile.username);
    setIsSendingRequest(true);
    try {
      await acceptFriendRequest(receivedRequest.id);
      // Refresh the entire page to update all UI elements
      window.location.reload();
    } catch (err) {
      console.error('Failed to accept friend request:', err);
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleDeclineFriendRequest = async () => {
    if (!profile) return;

    // Find the received request from this user
    const receivedRequest = friendRequests.find(request => request.sender.id === profile.id);
    if (!receivedRequest) {
      console.log('No received request found from user:', profile.id);
      return;
    }

    console.log('Attempting to decline request:', receivedRequest.id, 'from user:', profile.username);
    setIsSendingRequest(true);
    try {
      await declineFriendRequest(receivedRequest.id);
      // Refresh the entire page to update all UI elements
      window.location.reload();
    } catch (err) {
      console.error('Failed to decline friend request:', err);
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleSendMessage = async () => {
    if (!profile) return;
    
    try {
      const conversation = await openConversation(profile.id);
      if (conversation) {
        // Navigate to DM page
        window.location.href = '/dm';
      }
    } catch (err) {
      console.error('Failed to open conversation:', err);
      alert('Failed to start conversation. Please try again.');
    }
  };

  const isFriend = friends.some(friend => friend.id === profile?.id);
  const hasSentRequest = sentRequests.some(request => request.receiver.id === profile?.id);
  const hasReceivedRequest = friendRequests.some(request => request.sender.id === profile?.id);
  const isOwnProfile = currentUser?.id === profile?.id;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-esprit-red"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Profile Not Found</h1>
        <p className="text-gray-600 mb-6">{error || 'The user you are looking for does not exist.'}</p>
        <a
          href="/"
          className="bg-esprit-red text-white px-6 py-3 rounded-lg hover:bg-esprit-dark-red transition-colors"
        >
          Go Home
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-start space-x-6">
          <img
            src={profile.avatar_url || '/default-avatar.svg'}
            alt={profile.display_name || profile.username}
            className="h-24 w-24 rounded-full"
          />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {profile.display_name || profile.username}
                </h1>
                <p className="text-gray-600">@{profile.username}</p>
                <p className="text-sm text-gray-500 capitalize mt-1">{profile.role}</p>
              </div>
              
              {!isOwnProfile && (
                <div className="flex space-x-2">
                  {/* Message Button - Show for friends */}
                  {isFriend && (
                    <button
                      onClick={handleSendMessage}
                      className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors bg-blue-600 text-white hover:bg-blue-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Message</span>
                    </button>
                  )}
                  
                  {/* Friend Request Buttons */}
                  {!isFriend && (
                    <>
                      {hasReceivedRequest ? (
                        // Show Accept/Decline buttons for received requests
                        <>
                          <button
                            onClick={handleAcceptFriendRequest}
                            disabled={isSendingRequest}
                            className="flex items-center space-x-2 px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-green-600 text-white hover:bg-green-700"
                          >
                            <UserPlus className="h-4 w-4" />
                            <span>{isSendingRequest ? 'Accepting...' : 'Accept'}</span>
                          </button>
                          <button
                            onClick={handleDeclineFriendRequest}
                            disabled={isSendingRequest}
                            className="flex items-center space-x-2 px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-red-600 text-white hover:bg-red-700"
                          >
                            <span>{isSendingRequest ? 'Declining...' : 'Decline'}</span>
                          </button>
                        </>
                      ) : hasSentRequest ? (
                        // Show Cancel button for sent requests
                        <button
                          onClick={handleCancelFriendRequest}
                          disabled={isSendingRequest}
                          className="flex items-center space-x-2 px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-gray-500 text-white hover:bg-gray-600"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>{isSendingRequest ? 'Canceling...' : 'Cancel Request'}</span>
                        </button>
                      ) : (
                        // Show Add Friend button when no requests exist
                        <button
                          onClick={handleSendFriendRequest}
                          disabled={isSendingRequest}
                          className="flex items-center space-x-2 px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-esprit-red text-white hover:bg-esprit-dark-red"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>{isSendingRequest ? 'Sending...' : 'Add Friend'}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
            
            {profile.bio && (
              <p className="mt-4 text-gray-700">{profile.bio}</p>
            )}
          </div>
        </div>
      </div>

      {/* Profile Posts */}
      <div className="space-y-6">
        {/* Create Post (only for own profile) */}
        {isOwnProfile && (
          <CreatePost 
            section="profile" 
            targetUserId={profile.id}
            onPostCreated={refresh}
          />
        )}

        {/* Posts */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            Posts
          </h2>

          {postsLoading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                      <div className="h-3 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLike={() => likePost(post.id)}
                  onUnlike={() => unlikePost(post.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {isOwnProfile ? "You haven't posted anything yet." : "No posts yet."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
