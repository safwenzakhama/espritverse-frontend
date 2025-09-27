import { useState, useEffect } from 'react';
import { friendsApi } from '@/lib/api';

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

export const useFriendRequests = () => {
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFriendRequests = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: apiError } = await friendsApi.getFriendRequests();
      
      if (apiError) {
        setError(apiError);
        return;
      }

      setFriendRequests(data?.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch friend requests');
    } finally {
      setIsLoading(false);
    }
  };

  const sendFriendRequest = async (receiverId: number) => {
    try {
      const { data, error: apiError } = await friendsApi.sendFriendRequest(receiverId);
      
      if (apiError) {
        throw new Error(apiError);
      }

      // Refresh friend requests
      await fetchFriendRequests();
      return data;
    } catch (err) {
      throw err;
    }
  };

  const acceptRequest = async (requestId: number) => {
    try {
      const { data, error: apiError } = await friendsApi.acceptFriendRequest(requestId);
      
      if (apiError) {
        throw new Error(apiError);
      }

      // Refresh friend requests
      await fetchFriendRequests();
      return data;
    } catch (err) {
      throw err;
    }
  };

  const declineRequest = async (requestId: number) => {
    try {
      const { data, error: apiError } = await friendsApi.declineFriendRequest(requestId);
      
      if (apiError) {
        throw new Error(apiError);
      }

      // Refresh friend requests
      await fetchFriendRequests();
      return data;
    } catch (err) {
      throw err;
    }
  };

  const cancelFriendRequest = async (requestId: number) => {
    try {
      const { data, error: apiError } = await friendsApi.cancelFriendRequest(requestId);
      
      if (apiError) {
        throw new Error(apiError);
      }

      // Refresh friend requests
      await fetchFriendRequests();
      return data;
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    fetchFriendRequests();
  }, []);

  return {
    friendRequests,
    isLoading,
    error,
    sendFriendRequest,
    acceptRequest,
    declineRequest,
    cancelFriendRequest,
    refresh: fetchFriendRequests,
  };
};
