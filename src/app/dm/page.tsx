'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import ConversationList from '../../components/ConversationList';
import MessageList from '../../components/MessageList';
import MessageInput from '../../components/MessageInput';
import { useDM, Conversation } from '../../hooks/useDM';

export default function DMPage() {
  const router = useRouter();
  const { 
    conversations, 
    messages, 
    currentConversation, 
    loading, 
    error,
    fetchMessages,
    sendMessage,
    markConversationRead,
    setCurrentConversation 
  } = useDM();
  
  // Ensure conversations is always an array
  const safeConversations = Array.isArray(conversations) ? conversations : [];
  
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  const handleConversationSelect = async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setCurrentConversation(conversation);
    
    // Fetch messages for this conversation immediately
    await fetchMessages(conversation.id);
    
    // Mark conversation as read
    await markConversationRead(conversation.id);
  };

  const handleSendMessage = async (content: string, image?: File) => {
    if (!selectedConversation) return;
    
    await sendMessage(selectedConversation.id, content, image);
  };

  const handleBackToConversations = () => {
    setSelectedConversation(null);
    setCurrentConversation(null);
  };

  // Auto-fetch messages when currentConversation changes
  useEffect(() => {
    if (currentConversation) {
      fetchMessages(currentConversation.id);
    }
  }, [currentConversation, fetchMessages]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push('/')}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            
            {selectedConversation ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleBackToConversations}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <img
                  src={selectedConversation.other_participant?.avatar_url || '/default-avatar.svg'}
                  alt={selectedConversation.other_participant?.display_name || selectedConversation.other_participant?.username}
                  className="h-8 w-8 rounded-full border border-gray-200"
                />
                <div>
                  <h1 className="font-semibold text-gray-900">
                    {selectedConversation.other_participant?.display_name || selectedConversation.other_participant?.username}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {selectedConversation.other_participant?.role}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <MessageCircle className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-semibold text-gray-900">Direct Messages</h1>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex h-[calc(100vh-73px)]">
          {!selectedConversation ? (
            /* Conversations List */
            <div className="w-full max-w-md border-r border-gray-200 bg-white">
              <ConversationList
                onConversationSelect={handleConversationSelect}
                selectedConversationId={selectedConversation ? (selectedConversation as Conversation).id : undefined}
              />
            </div>
          ) : (
            /* Chat Interface */
            <div className="flex-1 flex flex-col bg-white">
              {/* Messages */}
              <MessageList
                messages={messages}
                loading={loading}
              />

              {/* Message Input */}
              <MessageInput
                onSendMessage={handleSendMessage}
                disabled={loading}
              />
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg">
            <p className="font-medium">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
