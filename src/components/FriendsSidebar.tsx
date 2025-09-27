'use client';

import { useFriends } from '@/hooks/useFriends';
import { Users, UserPlus, Check, X } from 'lucide-react';
import { useState } from 'react';

export default function FriendsSidebar() {
  const { 
    friends, 
    friendRequests, 
    sentRequests,
    isLoading: friendsLoading, 
    acceptFriendRequest, 
    declineFriendRequest 
  } = useFriends();
  const [isExpanded, setIsExpanded] = useState(false);

  // Only show received friend requests (where current user is the receiver)
  const pendingReceivedRequests = friendRequests.filter((req: any) => req.status === 'pending');

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900 text-sm">Contacts</h3>
        <div className="flex space-x-1">
          <button className="p-1 hover:bg-gray-100 rounded">
            <Users className="h-4 w-4 text-gray-600" />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded">
            <UserPlus className="h-4 w-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Friend Requests (Received) */}
      {pendingReceivedRequests.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <UserPlus className="h-4 w-4 mr-1" />
            Friend Requests ({pendingReceivedRequests.length})
          </h4>
          <div className="space-y-2">
            {pendingReceivedRequests.slice(0, 3).map((request: any) => (
              <div key={request.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                <img
                  src={request.sender.avatar_url || '/default-avatar.svg'}
                  alt={request.sender.display_name || request.sender.username}
                  className="h-8 w-8 rounded-full"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {request.sender.display_name || request.sender.username}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{request.sender.role}</p>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={async () => {
                      await acceptFriendRequest(request.id);
                      // The useFriends hook will automatically refresh the data
                    }}
                    className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                    title="Accept"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={async () => {
                      await declineFriendRequest(request.id);
                      // The useFriends hook will automatically refresh the data
                    }}
                    className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                    title="Decline"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            {pendingReceivedRequests.length > 3 && (
              <p className="text-xs text-gray-500 text-center">
                +{pendingReceivedRequests.length - 3} more requests
              </p>
            )}
          </div>
        </div>
      )}

      {/* Facebook-style Friends List */}
      <div className="space-y-1 max-h-80 overflow-y-auto">
        {friendsLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3 animate-pulse">
                <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
            ))}
          </div>
        ) : friends.length > 0 ? (
          friends.map((friend) => (
            <div key={friend.id} className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <div className="relative">
                <img
                  src={friend.avatar_url || '/default-avatar.svg'}
                  alt={friend.display_name || friend.username}
                  className="h-8 w-8 rounded-full"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {friend.display_name || friend.username}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4">
            <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No contacts yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
