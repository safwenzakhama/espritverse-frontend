import { useState, useEffect, useCallback } from 'react';
import { dmApi } from '../lib/api';
import { useAuth } from './useAuth';

export interface Conversation {
  id: number;
  participants: Array<{
    id: number;
    username: string;
    display_name: string;
    avatar_url: string;
    role: string;
  }>;
  last_message: {
    id: number;
    conversation: number;
    sender: {
      id: number;
      username: string;
      display_name: string;
      avatar_url: string;
      role: string;
    };
    content: string;
    image: string | null;
    image_url: string | null;
    is_read: boolean;
    created_at: string;
  } | null;
  unread_count: number;
  other_participant: {
    id: number;
    username: string;
    display_name: string;
    avatar_url: string;
    role: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: number;
  conversation: number;
  sender: {
    id: number;
    username: string;
    display_name: string;
    avatar_url: string;
    role: string;
  };
  content: string;
  image: string | null;
  image_url: string | null;
  is_read: boolean;
  created_at: string;
}

interface UseDMReturn {
  conversations: Conversation[];
  messages: Message[];
  currentConversation: Conversation | null;
  loading: boolean;
  error: string | null;
  fetchConversations: () => Promise<void>;
  openConversation: (userId: number) => Promise<Conversation | null>;
  fetchMessages: (conversationId: number) => Promise<void>;
  sendMessage: (conversationId: number, content: string, image?: File) => Promise<Message | null>;
  markConversationRead: (conversationId: number) => Promise<void>;
  setCurrentConversation: (conversation: Conversation | null) => void;
  refreshConversations: () => Promise<void>;
}

export const useDM = (): UseDMReturn => {
  const { isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debug logging
  console.log('useDM: conversations type:', typeof conversations, 'isArray:', Array.isArray(conversations), 'value:', conversations);

  const fetchConversations = useCallback(async () => {
    if (!isAuthenticated) {
      setConversations([]);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const { data, error: apiError } = await dmApi.getConversations();
      console.log('useDM: API response:', { data, apiError });
      
      if (apiError) {
        setError(apiError);
        setConversations([]);
      } else {
        // Handle paginated response
        const conversationsData = data?.results || [];
        console.log('useDM: Setting conversations to:', conversationsData);
        setConversations(conversationsData);
      }
    } catch (err) {
      console.error('useDM: Error fetching conversations:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch conversations');
      setConversations([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const openConversation = useCallback(async (userId: number): Promise<Conversation | null> => {
    if (!isAuthenticated) return null;

    setLoading(true);
    setError(null);
    
    try {
      const { data, error: apiError } = await dmApi.openConversation(userId);
      if (apiError) {
        setError(apiError);
        return null;
      }
      
      if (data && data.id) {
        // Update conversations list
        setConversations(prev => {
          const existing = prev.find(c => c.id === data.id);
          if (existing) {
            return prev.map(c => c.id === data.id ? data : c);
          } else {
            return [data, ...prev];
          }
        });
        
        return data;
      }
      return null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open conversation');
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchMessages = useCallback(async (conversationId: number) => {
    if (!isAuthenticated) {
      setMessages([]);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const { data, error: apiError } = await dmApi.getMessages(conversationId);
      if (apiError) {
        setError(apiError);
        setMessages([]);
      } else {
        setMessages(data?.results || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch messages');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const sendMessage = useCallback(async (
    conversationId: number, 
    content: string, 
    image?: File
  ): Promise<Message | null> => {
    if (!isAuthenticated) return null;

    setError(null);
    
    try {
      const { data, error: apiError } = await dmApi.sendMessage(conversationId, { content, image });
      if (apiError) {
        setError(apiError);
        return null;
      }
      
      if (data) {
        // Add message to current messages
        setMessages(prev => [...prev, data]);
        
        // Update conversations list with new last message
        setConversations(prev => 
          prev.map(conv => 
            conv.id === conversationId 
              ? { ...conv, last_message: data, updated_at: data.created_at }
              : conv
          )
        );
        
        return data;
      }
      return null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      return null;
    }
  }, [isAuthenticated]);

  const markConversationRead = useCallback(async (conversationId: number) => {
    if (!isAuthenticated) return;

    try {
      await dmApi.markConversationRead(conversationId);
      
      // Update local state
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, unread_count: 0 }
            : conv
        )
      );
      
      setMessages(prev => 
        prev.map(msg => 
          msg.conversation === conversationId 
            ? { ...msg, is_read: true }
            : msg
        )
      );
    } catch (err) {
      console.error('Failed to mark conversation as read:', err);
    }
  }, [isAuthenticated]);

  const refreshConversations = useCallback(async () => {
    await fetchConversations();
  }, [fetchConversations]);

  // Fetch conversations on mount and when authentication changes
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Poll for new conversations every 15 seconds
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      fetchConversations();
    }, 15000); // Poll every 15 seconds

    return () => clearInterval(interval);
  }, [isAuthenticated, fetchConversations]);

  // Poll for new messages when a conversation is selected
  useEffect(() => {
    if (!isAuthenticated || !currentConversation) return;

    const interval = setInterval(() => {
      fetchMessages(currentConversation.id);
    }, 8000); // Poll every 8 seconds

    return () => clearInterval(interval);
  }, [isAuthenticated, currentConversation, fetchMessages]);

  return {
    conversations,
    messages,
    currentConversation,
    loading,
    error,
    fetchConversations,
    openConversation,
    fetchMessages,
    sendMessage,
    markConversationRead,
    setCurrentConversation,
    refreshConversations,
  };
};
