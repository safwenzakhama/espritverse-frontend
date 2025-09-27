// import type { paths } from './api-types'; // Unused for now

// Base API URL - use environment variable for local development
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://espritversebackend-production.up.railway.app/api';

// Helper type for API responses
type ApiResponse<T> = {
  data: T;
  error?: string;
  errorData?: Record<string, unknown>; // Full error response from server
};

// Generic fetch wrapper with auth
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint}`;
  
  // Get auth token from localStorage
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  
  // Only set Content-Type if not already set (for FormData)
  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
    console.log('🔑 Sending request with token:', token.substring(0, 20) + '...');
  } else {
    console.log('❌ No token found for request to:', endpoint);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      // Handle 401 Unauthorized specifically
      if (response.status === 401) {
        // Clear invalid tokens
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
        return {
          data: null as T,
          error: 'Authentication required. Please log in again.',
        };
      }
      
      // Try to parse JSON error response, preserve the full error object for moderation feedback
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      let errorData = null;
      try {
        errorData = await response.json();
        console.log('API Error Data:', errorData);
        errorMessage = errorData.detail || errorData.message || errorMessage;
      } catch {
        // If JSON parsing fails, use the response text or status text
        try {
          const text = await response.text();
          errorMessage = text || errorMessage;
        } catch {
          // Keep the original error message
        }
      }
      
      return {
        data: null as T,
        error: errorMessage,
        errorData: errorData,
      };
    }

    // Try to parse JSON response, handle non-JSON responses
    try {
      const data = await response.json();
      return { data };
    } catch {
      // If response is not JSON, return the text content
      try {
        const text = await response.text();
        return { data: text as T };
      } catch {
        return {
          data: null as T,
          error: 'Invalid response format',
        };
      }
    }
  } catch (error) {
    return {
      data: null as T,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

// Auth API functions
export const authApi = {
  async login(credentials: { username: string; password: string }) {
    return apiRequest<{
      access: string;
      refresh: string;
    }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async register(userData: {
    username: string;
    email: string;
    password: string;
    display_name?: string;
    role?: 'student' | 'admin' | 'committee_admin' | 'club_manager';
  }) {
    return apiRequest<{
      username: string;
      email: string;
      display_name?: string;
      role?: string;
    }>('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async refreshToken(refreshToken: string) {
    return apiRequest<{
      access: string;
    }>('/auth/refresh/', {
      method: 'POST',
      body: JSON.stringify({ refresh: refreshToken }),
    });
  },
};

// Posts API functions
export const postsApi = {
  async getPosts(section?: string, page = 1) {
    const params = new URLSearchParams();
    if (section) params.append('section', section);
    params.append('page', page.toString());
    
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
        id: number;
        section: string;
        author: {
          id: number;
          username: string;
          display_name: string;
          avatar_url: string;
          role: string;
        };
        title: string;
        content: string;
        image_url: string;
        created_at: string;
        updated_at: string;
        is_pinned: boolean;
        comments_count: number;
        likes_count: number;
        is_liked: boolean;
      }>;
    }>(`/posts/?${params.toString()}`);
  },

  async getFeed(section: string, page = 1) {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
        id: number;
        section: string;
        author: {
          id: number;
          username: string;
          display_name: string;
          avatar_url: string;
          role: string;
        };
        title: string;
        content: string;
        image_url: string;
        created_at: string;
        updated_at: string;
        is_pinned: boolean;
        comments_count: number;
        likes_count: number;
        is_liked: boolean;
      }>;
    }>(`/feed/${section}/?page=${page}`);
  },

  async getPost(postId: number) {
    return apiRequest<{
      id: number;
      section: string;
      author: {
        id: number;
        username: string;
        display_name: string;
        avatar_url: string;
        role: string;
      };
      title: string;
      content: string;
      image_url: string;
      created_at: string;
      updated_at: string;
      is_pinned: boolean;
      comments_count: number;
      likes_count: number;
      is_liked: boolean;
    }>(`/posts/${postId}/`);
  },

  async getProfileFeed(userId: number, page = 1) {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
        id: number;
        section: string;
        author: {
          id: number;
          username: string;
          display_name: string;
          avatar_url: string;
          role: string;
        };
        title: string;
        content: string;
        image_url: string;
        created_at: string;
        updated_at: string;
        is_pinned: boolean;
        comments_count: number;
        likes_count: number;
        is_liked: boolean;
      }>;
    }>(`/feed/profile/${userId}/?page=${page}`);
  },

  async createPost(postData: {
    section: string;
    title: string;
    content: string;
    image?: File;
    target_user?: number;
  }) {
    const formData = new FormData();
    formData.append('section', postData.section);
    formData.append('title', postData.title);
    formData.append('content', postData.content);
    if (postData.image) {
      formData.append('image', postData.image);
    }
    if (postData.target_user) {
      formData.append('target_user', postData.target_user.toString());
    }

    return apiRequest<{
      id: number;
      section: string;
      author: {
        id: number;
        username: string;
        display_name: string;
        avatar_url: string;
        role: string;
      };
      title: string;
      content: string;
      image_url: string;
      created_at: string;
      updated_at: string;
      is_pinned: boolean;
      comments_count: number;
      likes_count: number;
      is_liked: boolean;
    }>('/posts/', {
      method: 'POST',
      body: formData,
    });
  },

  async likePost(postId: number) {
    return apiRequest<{ success: boolean }>(`/posts/${postId}/like/`, {
      method: 'POST',
    });
  },

  async unlikePost(postId: number) {
    return apiRequest<{ success: boolean }>(`/posts/${postId}/unlike/`, {
      method: 'POST',
    });
  },

  async deletePost(postId: number) {
    return apiRequest<{ success: boolean }>(`/posts/${postId}/`, {
      method: 'DELETE',
    });
  },
};

// Comments API functions
export const commentsApi = {
  async getComments(postId: number) {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
        id: number;
        post: number;
        author: {
          id: number;
          username: string;
          display_name: string;
          avatar_url: string;
          role: string;
        };
        content: string;
        image_url: string;
        created_at: string;
        updated_at: string;
        likes_count: number;
      }>;
    }>(`/posts/${postId}/comments/`);
  },

  async createComment(postId: number, commentData: {
    content: string;
    image?: File;
  }) {
    const formData = new FormData();
    formData.append('post', postId.toString());
    formData.append('content', commentData.content);
    if (commentData.image) {
      formData.append('image', commentData.image);
    }

    return apiRequest<{
      id: number;
      post: number;
      author: {
        id: number;
        username: string;
        display_name: string;
        avatar_url: string;
        role: string;
      };
      content: string;
      image_url: string;
      created_at: string;
      updated_at: string;
      likes_count: number;
    }>('/comments/', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  },

  async likeComment(commentId: number) {
    return apiRequest<{ success: boolean }>(`/comments/${commentId}/like/`, {
      method: 'POST',
    });
  },

  async unlikeComment(commentId: number) {
    return apiRequest<{ success: boolean }>(`/comments/${commentId}/unlike/`, {
      method: 'POST',
    });
  },
};

// Users/Profiles API functions
export const usersApi = {
  async getMe() {
    return apiRequest<{
      id: number;
      username: string;
      email: string;
      display_name: string;
      bio: string;
      avatar_url: string;
      role: string;
    }>('/users/me/');
  },

  async searchUsers(query: string) {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
        id: number;
        username: string;
        display_name: string;
        avatar_url: string;
        role: string;
      }>;
    }>(`/profiles/?q=${encodeURIComponent(query)}`);
  },

  async getProfile(username: string) {
    return apiRequest<{
      id: number;
      username: string;
      display_name: string;
      bio: string;
      role: string;
      avatar_url: string;
    }>(`/profiles/${username}/`);
  },

  async updateProfile(profileData: {
    display_name?: string;
    bio?: string;
  }) {
    return apiRequest<{
      id: number;
      username: string;
      display_name: string;
      bio: string;
      role: string;
      avatar_url: string;
    }>('/profiles/me/', {
      method: 'PATCH',
      body: JSON.stringify(profileData),
    });
  },

  async updateProfileWithAvatar(formData: FormData) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    const url = `${API_BASE}/profiles/me/`;
    
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'PATCH',
      headers,
      body: formData,
    });

    if (!response.ok) {
      if (response.status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
        return {
          data: null,
          error: 'Authentication required. Please log in again.',
        };
      }
      
      const errorData = await response.json().catch(() => ({}));
      return {
        data: null,
        error: errorData.detail || `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const data = await response.json();
    return { data, error: null };
  },
};

// Friends API functions
export const friendsApi = {
  async getFriends() {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
        id: number;
        username: string;
        display_name: string;
        avatar_url: string;
        role: string;
      }>;
    }>('/friends/');
  },

  async getFriendRequests() {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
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
      }>;
    }>('/friends/requests/?box=all');
  },

  async sendFriendRequest(receiverId: number) {
    return apiRequest<{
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
      status: string;
      created_at: string;
    }>('/friends/requests/', {
      method: 'POST',
      body: JSON.stringify({ receiver_id: receiverId }),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  },

  async acceptFriendRequest(requestId: number) {
    return apiRequest<{ success: boolean }>(`/friends/requests/${requestId}/accept/`, {
      method: 'POST',
    });
  },

  async declineFriendRequest(requestId: number) {
    return apiRequest<{ success: boolean }>(`/friends/requests/${requestId}/decline/`, {
      method: 'POST',
    });
  },

  async cancelFriendRequest(requestId: number) {
    return apiRequest<{ success: boolean }>(`/friends/requests/${requestId}/cancel/`, {
      method: 'POST',
    });
  },

  async unfriend(userId: number) {
    return apiRequest<{ success: boolean }>('/friends/unfriend/', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    });
  },
};

// Notifications API functions
export const notificationsApi = {
  async getNotifications(page = 1) {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
        id: number;
        type: 'comment_on_post' | 'like_on_post' | 'like_on_comment' | 'friend_request' | 'friend_accepted';
        actor: {
          id: number;
          username: string;
          display_name: string;
          avatar_url: string;
          role: string;
        };
        post: number | null;
        comment: number | null;
        friend_request: number | null;
        is_read: boolean;
        created_at: string;
      }>;
    }>(`/notifications/?page=${page}`);
  },

  async markAsRead(notificationId: number) {
    return apiRequest<{ success: boolean }>(`/notifications/${notificationId}/read/`, {
      method: 'POST',
    });
  },

  async markAllAsRead() {
    return apiRequest<{ success: boolean }>('/notifications/mark-all-read/', {
      method: 'POST',
    });
  },

  async deleteNotification(notificationId: number) {
    return apiRequest<{ success: boolean }>(`/notifications/${notificationId}/`, {
      method: 'DELETE',
    });
  },

  async bulkAction(action: 'delete_all' | 'delete_read' | 'delete_unread' | 'mark_all_read') {
    return apiRequest<{
      deleted?: number;
      marked_read?: number;
    }>('/notifications/bulk-action/', {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
  },
};

// DM (Direct Messages) API functions
export const dmApi = {
  async getConversations() {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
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
      }>;
    }>('/dm/conversations/');
  },

  async openConversation(userId: number) {
    return apiRequest<{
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
    }>('/dm/conversations/open/', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    });
  },

  async getMessages(conversationId: number, page = 1) {
    return apiRequest<{
      count: number;
      next: string | null;
      previous: string | null;
      results: Array<{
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
      }>;
    }>(`/dm/messages/?conversation=${conversationId}&page=${page}`);
  },

  async sendMessage(conversationId: number, messageData: {
    content: string;
    image?: File;
  }) {
    const formData = new FormData();
    formData.append('conversation', conversationId.toString());
    formData.append('content', messageData.content);
    if (messageData.image) {
      formData.append('image', messageData.image);
    }

    return apiRequest<{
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
    }>('/dm/messages/', {
      method: 'POST',
      body: formData,
    });
  },

  async markMessageRead(messageId: number) {
    return apiRequest<{ success: boolean }>(`/dm/messages/${messageId}/mark_read/`, {
      method: 'PATCH',
    });
  },

  async markConversationRead(conversationId: number) {
    return apiRequest<{ success: boolean }>('/dm/messages/mark_conversation_read/', {
      method: 'POST',
      body: JSON.stringify({ conversation_id: conversationId }),
    });
  },
};
