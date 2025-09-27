'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, MoreHorizontal } from 'lucide-react';
import { commentsApi } from '@/lib/api';

interface Comment {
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
}

interface CommentListProps {
  postId: number;
  onLikeComment?: (commentId: number) => void;
  onUnlikeComment?: (commentId: number) => void;
  refreshTrigger?: number; // Add this to trigger refresh from parent
}

export default function CommentList({ postId, onLikeComment, onUnlikeComment, refreshTrigger }: CommentListProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: apiError } = await commentsApi.getComments(postId);
      
      if (apiError) {
        setError(apiError);
        return;
      }

      if (data) {
        setComments(data.results);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch comments');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLikeComment = async (commentId: number) => {
    try {
      const response = await commentsApi.likeComment(commentId);
      if (response.error) {
        console.error('Failed to like comment:', response.error);
        return;
      }
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? { ...comment, likes_count: comment.likes_count + 1, is_liked: true }
          : comment
      ));
      onLikeComment?.(commentId);
    } catch (err) {
      console.error('Failed to like comment:', err);
    }
  };

  const handleUnlikeComment = async (commentId: number) => {
    try {
      const response = await commentsApi.unlikeComment(commentId);
      if (response.error) {
        console.error('Failed to unlike comment:', response.error);
        return;
      }
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? { ...comment, likes_count: Math.max(0, comment.likes_count - 1), is_liked: false }
          : comment
      ));
      onUnlikeComment?.(commentId);
    } catch (err) {
      console.error('Failed to unlike comment:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId, refreshTrigger]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="flex space-x-3">
              <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={fetchComments}
          className="bg-esprit-red text-white px-4 py-2 rounded-lg hover:bg-esprit-dark-red transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No comments yet. Be the first to comment!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div key={comment.id} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-start space-x-3">
            <Link href={`/profile/${comment.author.username}`}>
              <img
                src={comment.author.avatar_url || '/default-avatar.png'}
                alt={comment.author.display_name}
                className="h-8 w-8 rounded-full hover:opacity-80 transition-opacity"
              />
            </Link>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <Link
                  href={`/profile/${comment.author.username}`}
                  className="font-semibold text-gray-900 hover:text-esprit-red transition-colors"
                >
                  {comment.author.display_name}
                </Link>
                <span className="text-gray-500 text-sm">@{comment.author.username}</span>
                <span className="text-gray-500 text-sm">•</span>
                <span className="text-gray-500 text-sm">{formatDate(comment.created_at)}</span>
              </div>
              
              <p className="text-gray-700 mb-3 whitespace-pre-wrap">{comment.content}</p>
              
              {comment.image_url && (
                <div className="mb-3">
                  <img
                    src={comment.image_url}
                    alt="Comment image"
                    className="max-w-sm h-48 object-cover rounded-lg"
                  />
                </div>
              )}
              
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleLikeComment(comment.id)}
                  className={`flex items-center space-x-1 transition-colors ${
                    comment.is_liked
                      ? 'text-red-600'
                      : 'text-gray-500 hover:text-red-600'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${comment.is_liked ? 'fill-current' : ''}`} />
                  <span className="text-sm font-medium">{comment.likes_count}</span>
                </button>
              </div>
            </div>
            
            <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
