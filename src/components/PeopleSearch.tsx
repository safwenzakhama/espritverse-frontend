'use client';

import { useState, useEffect, useCallback } from 'react';
import { usersApi, friendsApi } from '@/lib/api';
import { Search, UserPlus, User, Check } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

interface User {
  id: number;
  username: string;
  display_name: string;
  avatar_url: string;
  role: string;
}

interface PeopleSearchProps {
  onFriendRequestSent?: () => void;
}

export default function PeopleSearch({ onFriendRequestSent }: PeopleSearchProps = {}) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sendingRequests, setSendingRequests] = useState<Set<number>>(new Set());
  const [sentRequests, setSentRequests] = useState<Set<number>>(new Set());

  const fetchExistingSentRequests = useCallback(async () => {
    if (!user) return;
    
    try {
      console.log('Fetching existing sent requests for user:', user.id);
      const { data, error: apiError } = await friendsApi.getFriendRequests();
      
      if (apiError) {
        console.error('Failed to fetch friend requests:', apiError);
        return;
      }

      if (data) {
        console.log('All friend requests:', data.results);
        // Get all sent requests (where current user is the sender)
        const sent = data.results.filter(req => req.sender.id === user.id);
        console.log('Sent requests:', sent);
        const sentUserIds = new Set(sent.map(req => req.receiver.id));
        console.log('Sent user IDs:', Array.from(sentUserIds));
        setSentRequests(sentUserIds);
      }
    } catch (err) {
      console.error('Failed to fetch existing sent requests:', err);
    }
  }, [user]);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: apiError } = await usersApi.searchUsers(query);
      
      if (apiError) {
        setError(apiError);
        return;
      }

      setSearchResults(data?.results || []);
      
      // Fetch existing sent requests when search results are loaded
      if (user) {
        await fetchExistingSentRequests();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setIsLoading(false);
    }
  }, [fetchExistingSentRequests, user]);

  const handleSendFriendRequest = async (userId: number) => {
    setSendingRequests(prev => new Set(prev).add(userId));
    
    try {
      const { error: apiError } = await friendsApi.sendFriendRequest(userId);
      
      if (apiError) {
        setError(apiError);
        return;
      }
      
      // Refresh the search results and notify parent component
      await fetchExistingSentRequests();
      onFriendRequestSent?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send friend request');
    } finally {
      setSendingRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      handleSearch(searchQuery);
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    if (user) {
      fetchExistingSentRequests();
    }
  }, [user?.id]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="font-semibold text-gray-900 text-sm mb-3">Find People</h3>

      {/* Search Input */}
      <div className="relative mb-4">
        <input
          type="text"
          placeholder="Search by username or name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-esprit-red focus:border-transparent"
        />
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
      </div>

      {/* Search Results */}
      {isLoading && (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3 p-2 animate-pulse">
              <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-24 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="text-red-600 text-sm text-center py-4">
          {error}
        </div>
      )}

      {!isLoading && !error && searchResults.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {searchResults.map((user) => (
            <div key={user.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <img
                src={user.avatar_url || '/default-avatar.svg'}
                alt={user.display_name || user.username}
                className="h-8 w-8 rounded-full"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.display_name || user.username}
                </p>
                <p className="text-xs text-gray-500">@{user.username}</p>
                <p className="text-xs text-gray-400 capitalize">{user.role}</p>
              </div>
              <div className="flex items-center space-x-1">
                {(() => {
                  const hasSent = sentRequests.has(user.id);
                  console.log(`User ${user.username} (${user.id}): hasSent=${hasSent}, sentRequests=`, Array.from(sentRequests));
                  return hasSent ? (
                    <div className="p-1 text-green-600 bg-green-50 rounded" title="Friend Request Sent">
                      <Check className="h-4 w-4" />
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSendFriendRequest(user.id)}
                      disabled={sendingRequests.has(user.id)}
                      className="p-1 text-esprit-red hover:bg-esprit-red hover:text-white rounded transition-colors disabled:opacity-50"
                      title="Send Friend Request"
                    >
                      {sendingRequests.has(user.id) ? (
                        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <UserPlus className="h-4 w-4" />
                      )}
                    </button>
                  );
                })()}
                <Link
                  href={`/profile/${user.username}`}
                  className="p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 rounded transition-colors"
                  title="View Profile"
                >
                  <User className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && !error && searchQuery && searchResults.length === 0 && (
        <div className="text-center py-4">
          <User className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">No users found</p>
          <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
        </div>
      )}

      {!isLoading && !error && !searchQuery && (
        <div className="text-center py-4">
          <Search className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">Search for people to connect with</p>
        </div>
      )}
    </div>
  );
}
