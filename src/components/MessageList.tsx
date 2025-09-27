'use client';

import { useEffect, useRef } from 'react';
import { Message } from '../hooks/useDM';
import { useAuth } from '../hooks/useAuth';

interface MessageListProps {
  messages: Message[];
  loading?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export default function MessageList({ 
  messages, 
  loading = false, 
  onLoadMore, 
  hasMore = false 
}: MessageListProps) {
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const shouldShowDate = (currentMessage: Message, previousMessage: Message | null) => {
    if (!previousMessage) return true;
    
    const currentDate = new Date(currentMessage.created_at).toDateString();
    const previousDate = new Date(previousMessage.created_at).toDateString();
    
    return currentDate !== previousDate;
  };

  const shouldShowAvatar = (currentMessage: Message, nextMessage: Message | null) => {
    if (!nextMessage) return true;
    
    return (
      currentMessage.sender.id !== nextMessage.sender.id ||
      new Date(nextMessage.created_at).getTime() - new Date(currentMessage.created_at).getTime() > 5 * 60 * 1000 // 5 minutes
    );
  };

  if (loading && messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div 
      ref={messagesContainerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      {/* Load More Button */}
      {hasMore && onLoadMore && (
        <div className="flex justify-center">
          <button
            onClick={onLoadMore}
            className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
          >
            Load more messages
          </button>
        </div>
      )}

      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm mt-1">Start the conversation!</p>
          </div>
        </div>
      ) : (
        messages.map((message, index) => {
          const isOwnMessage = message.sender.id === user?.id;
          const previousMessage = index > 0 ? messages[index - 1] : null;
          const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
          const showDate = shouldShowDate(message, previousMessage);
          const showAvatar = shouldShowAvatar(message, nextMessage);

          return (
            <div key={message.id}>
              {/* Date Separator */}
              {showDate && (
                <div className="flex justify-center my-4">
                  <span className="px-3 py-1 text-xs text-gray-500 bg-gray-100 rounded-full">
                    {formatDate(message.created_at)}
                  </span>
                </div>
              )}

              {/* Message */}
              <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-2`}>
                <div className={`flex max-w-xs lg:max-w-md ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2`}>
                  {/* Avatar */}
                  {!isOwnMessage && showAvatar && (
                    <img
                      src={message.sender.avatar_url || '/default-avatar.svg'}
                      alt={message.sender.display_name || message.sender.username}
                      className="h-8 w-8 rounded-full border border-gray-200 flex-shrink-0"
                    />
                  )}
                  
                  {!isOwnMessage && !showAvatar && (
                    <div className="h-8 w-8 flex-shrink-0" />
                  )}

                  {/* Message Content */}
                  <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                    {/* Sender Name (only for other's messages and when showing avatar) */}
                    {!isOwnMessage && showAvatar && (
                      <span className="text-xs text-gray-500 mb-1 px-1">
                        {message.sender.display_name || message.sender.username}
                      </span>
                    )}

                    {/* Message Bubble */}
                    <div
                      className={`px-3 py-2 rounded-lg ${
                        isOwnMessage
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      {/* Text Content */}
                      {message.content && (
                        <p className="text-sm whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                      )}

                      {/* Image Content */}
                      {message.image_url && (
                        <div className="mt-2">
                          <img
                            src={message.image_url}
                            alt="Message attachment"
                            className="max-w-full h-auto rounded-lg border border-gray-200"
                            style={{ maxHeight: '300px' }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Timestamp */}
                    <span className={`text-xs text-gray-500 mt-1 px-1 ${
                      isOwnMessage ? 'text-right' : 'text-left'
                    }`}>
                      {formatTime(message.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
}
