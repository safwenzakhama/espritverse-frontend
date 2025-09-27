import { useState, useEffect, useCallback } from 'react';
import { friendsApi } from '@/lib/api';
import { useAuth } from './useAuth';

interface Friend {
  id: number;
  username: string;
  display_name: string;
  avatar_url: string;
  role: string;
}

interface FriendRequest {
  id: number;
  sender: {
    id: number;
    username: string;
    display_name: string;
    avatar_url: string;
    role: string;
  };
  receiver: {
    id: number;
    username: string;
    display_name: string;
    avatar_url: string;
    role: string;
  };
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

interface UseFriendsReturn {
  friends: Friend[];
  friendRequests: FriendRequest[];
  sentRequests: FriendRequest[];
  isLoading: boolean;
  error: string | null;
  sendFriendRequest: (userId: number) => Promise<void>;
  acceptFriendRequest: (requestId: number) => Promise<void>;
  declineFriendRequest: (requestId: number) => Promise<void>;
  cancelFriendRequest: (requestId: number) => Promise<void>;
  unfriend: (userId: number) => Promise<void>;
  refresh: () => void;
}

export const useFriends = (): UseFriendsReturn => {
  const { user } = useAuth();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFriends = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: apiError } = await friendsApi.getFriends();
      
      if (apiError) {
        setError(apiError);
        return;
      }

      if (data) {
        setFriends(data.results);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch friends');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFriendRequests = useCallback(async () => {
    try {
      console.log('useFriends: Fetching friend requests for user:', user?.id);
      const { data, error: apiError } = await friendsApi.getFriendRequests();
      
      if (apiError) {
        console.error('Failed to fetch friend requests:', apiError);
        return;
      }

      if (data && user) {
        console.log('useFriends: All friend requests:', data.results);
        // Separate received and sent requests, but only include pending ones in friendRequests
        const received = data.results.filter(req => req.receiver.id === user.id);
        const sent = data.results.filter(req => req.sender.id === user.id);
        
        // Only show pending requests in the friendRequests array
        const pendingReceived = received.filter(req => req.status === 'pending');
        const pendingSent = sent.filter(req => req.status === 'pending');
        
        console.log('useFriends: Received requests (all):', received);
        console.log('useFriends: Sent requests (all):', sent);
        console.log('useFriends: Pending received requests:', pendingReceived);
        console.log('useFriends: Pending sent requests:', pendingSent);
        console.log('useFriends: Request IDs:', data.results.map(req => ({ id: req.id, sender: req.sender.username, receiver: req.receiver.username, status: req.status })));
        
        setFriendRequests(pendingReceived);
        setSentRequests(pendingSent);
      }
    } catch (err) {
      console.error('Failed to fetch friend requests:', err);
    }
  }, [user]);

  const sendFriendRequest = async (userId: number) => {
    try {
      await friendsApi.sendFriendRequest(userId);
      // Refresh friend requests to show the new pending request
      fetchFriendRequests();
    } catch (err) {
      console.error('Failed to send friend request:', err);
    }
  };

  const acceptFriendRequest = async (requestId: number) => {
    try {
      await friendsApi.acceptFriendRequest(requestId);
      // Remove from requests and refresh both friends and requests lists
      setFriendRequests(prev => prev.filter(req => req.id !== requestId));
      // Refresh both friends list and friend requests to get updated data
      fetchFriends();
      fetchFriendRequests();
    } catch (err) {
      console.error('Failed to accept friend request:', err);
    }
  };

  const declineFriendRequest = async (requestId: number) => {
    try {
      await friendsApi.declineFriendRequest(requestId);
      // Remove from requests (backend now deletes the entry)
      setFriendRequests(prev => prev.filter(req => req.id !== requestId));
      // Refresh friend requests to ensure consistency
      fetchFriendRequests();
    } catch (err) {
      console.error('Failed to decline friend request:', err);
    }
  };

  const cancelFriendRequest = async (requestId: number) => {
    try {
      await friendsApi.cancelFriendRequest(requestId);
      // Remove from sent requests
      setSentRequests(prev => prev.filter(req => req.id !== requestId));
    } catch (err) {
      console.error('Failed to cancel friend request:', err);
    }
  };

  const unfriend = async (userId: number) => {
    try {
      await friendsApi.unfriend(userId);
      // Remove from friends list
      setFriends(prev => prev.filter(friend => friend.id !== userId));
    } catch (err) {
      console.error('Failed to unfriend user:', err);
    }
  };

  const refresh = () => {
    fetchFriends();
    fetchFriendRequests();
  };

  useEffect(() => {
    fetchFriends();
    fetchFriendRequests();
  }, []);

  return {
    friends,
    friendRequests,
    sentRequests,
    isLoading,
    error,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    cancelFriendRequest,
    unfriend,
    refresh,
  };
};
