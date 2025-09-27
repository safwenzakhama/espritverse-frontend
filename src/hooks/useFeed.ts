import { useState, useEffect, useCallback } from 'react';
import { postsApi } from '@/lib/api';

interface Post {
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
}

interface UseFeedReturn {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  loadMore: () => void;
  refresh: () => void;
  likePost: (postId: number) => Promise<void>;
  unlikePost: (postId: number) => Promise<void>;
}

export const useFeed = (section: string, targetUserId?: number): UseFeedReturn => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  const fetchPosts = useCallback(async (page = 1, append = false) => {
    // Don't fetch if section is empty
    if (!section) {
      return;
    }
    
    setIsLoading(true);
    setError(null);

    try {
      let response;
      
      if (section === 'profile' && targetUserId) {
        // For profile posts, use the profile feed endpoint
        response = await postsApi.getProfileFeed(targetUserId, page);
      } else {
        // For other sections, use the regular feed endpoint
        response = await postsApi.getFeed(section, page);
      }
      
      if (response.error) {
        setError(response.error);
        return;
      }
      
      const data = response.data;

      if (data) {
        if (append) {
          setPosts(prev => [...prev, ...data.results]);
        } else {
          setPosts(data.results);
        }
        
        setHasNextPage(!!data.next);
        setHasPreviousPage(!!data.previous);
        setCurrentPage(page);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch posts');
    } finally {
      setIsLoading(false);
    }
  }, [section, targetUserId]);

  const loadMore = () => {
    if (hasNextPage && !isLoading) {
      fetchPosts(currentPage + 1, true);
    }
  };

  const refresh = () => {
    fetchPosts(1, false);
  };

  const likePost = async (postId: number) => {
    try {
      const response = await postsApi.likePost(postId);
      if (response.error) {
        console.error('Failed to like post:', response.error);
        return;
      }
      // Update local state
      setPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, likes_count: post.likes_count + 1, is_liked: true }
          : post
      ));
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  };

  const unlikePost = async (postId: number) => {
    try {
      const response = await postsApi.unlikePost(postId);
      if (response.error) {
        console.error('Failed to unlike post:', response.error);
        return;
      }
      // Update local state
      setPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, likes_count: Math.max(0, post.likes_count - 1), is_liked: false }
          : post
      ));
    } catch (err) {
      console.error('Failed to unlike post:', err);
    }
  };

  useEffect(() => {
    fetchPosts(1, false);
  }, [section]);

  return {
    posts,
    isLoading,
    error,
    hasNextPage,
    hasPreviousPage,
    loadMore,
    refresh,
    likePost,
    unlikePost,
  };
};
