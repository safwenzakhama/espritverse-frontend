'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { postsApi, commentsApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Heart, MessageCircle, Share, ArrowLeft, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import CommentForm from '@/components/CommentForm';
import CommentList from '@/components/CommentList';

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

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [commentRefreshTrigger, setCommentRefreshTrigger] = useState(0);

  const postId = params?.id as string;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (postId) {
      fetchPost();
      fetchComments();
    }
  }, [postId, isAuthenticated, router]);

  const fetchPost = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await postsApi.getPost(parseInt(postId));
      if (response.error) {
        setError(response.error);
        return;
      }

      if (response.data) {
        setPost(response.data);
        setIsLiked(response.data.is_liked);
      } else {
        setError('Post not found');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch post');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await commentsApi.getComments(parseInt(postId));
      if (response.error) {
        console.error('Failed to fetch comments:', response.error);
        return;
      }
      setComments(response.data?.results || []);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const handleLike = async () => {
    if (isLiking || !post) return;
    
    setIsLiking(true);
    try {
      if (isLiked) {
        await postsApi.unlikePost(post.id);
        setPost(prev => prev ? { ...prev, likes_count: Math.max(0, prev.likes_count - 1), is_liked: false } : null);
        setIsLiked(false);
      } else {
        await postsApi.likePost(post.id);
        setPost(prev => prev ? { ...prev, likes_count: prev.likes_count + 1, is_liked: true } : null);
        setIsLiked(true);
      }
    } catch (err) {
      console.error('Failed to toggle like:', err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleCommentAdded = () => {
    setCommentRefreshTrigger(prev => prev + 1);
    if (post) {
      setPost(prev => prev ? { ...prev, comments_count: prev.comments_count + 1 } : null);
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

  const getSectionColor = (section: string) => {
    switch (section) {
      case 'esprit_committee':
        return 'bg-esprit-red text-white';
      case 'club':
        return 'bg-blue-500 text-white';
      case 'lost_and_found':
        return 'bg-yellow-500 text-white';
      case 'colocation':
        return 'bg-green-500 text-white';
      case 'profile':
        return 'bg-purple-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getSectionLabel = (section: string) => {
    switch (section) {
      case 'esprit_committee':
        return 'Committee';
      case 'club':
        return 'Club';
      case 'lost_and_found':
        return 'Lost & Found';
      case 'colocation':
        return 'Colocation';
      case 'profile':
        return 'Profile';
      default:
        return section;
    }
  };

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-esprit-red"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {error || 'Post not found'}
          </h1>
          <button
            onClick={() => router.back()}
            className="bg-esprit-red text-white px-6 py-3 rounded-lg hover:bg-esprit-dark-red transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back</span>
        </button>
      </div>

      {/* Post */}
      <article className="bg-white rounded-lg border border-gray-200 shadow-sm mb-6">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <Link href={`/profile/${post.author.username}`}>
                <img
                  src={post.author.avatar_url || '/default-avatar.png'}
                  alt={post.author.display_name}
                  className="h-12 w-12 rounded-full hover:opacity-80 transition-opacity"
                />
              </Link>
              <div>
                <div className="flex items-center space-x-2">
                  <Link
                    href={`/profile/${post.author.username}`}
                    className="font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                  >
                    {post.author.display_name}
                  </Link>
                  <span className="text-gray-500">@{post.author.username}</span>
                  {post.is_pinned && (
                    <span className="text-blue-600 text-xs font-medium">📌 Pinned</span>
                  )}
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSectionColor(post.section)}`}>
                    {getSectionLabel(post.section)}
                  </span>
                  <span className="text-gray-500 text-sm">{formatDate(post.created_at)}</span>
                </div>
              </div>
            </div>
            <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {post.title}
          </h1>
          
          <p className="text-gray-700 mb-6 whitespace-pre-wrap text-lg leading-relaxed">
            {post.content}
          </p>
          
          {post.image_url && (
            <div className="mb-6">
              <Image
                src={post.image_url}
                alt={post.title}
                width={800}
                height={600}
                className="w-full h-auto rounded-lg"
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <button
                onClick={handleLike}
                disabled={isLiking}
                className={`flex items-center space-x-2 transition-colors ${
                  isLiked 
                    ? 'text-red-600' 
                    : 'text-gray-500 hover:text-red-600'
                } ${isLiking ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Heart className={`h-6 w-6 ${isLiked ? 'fill-current' : ''}`} />
                <span className="text-sm font-medium">{post.likes_count}</span>
              </button>
              
              <div className="flex items-center space-x-2 text-gray-500">
                <MessageCircle className="h-6 w-6" />
                <span className="text-sm font-medium">{post.comments_count}</span>
              </div>
              
              <button className="flex items-center space-x-2 text-gray-500 hover:text-esprit-red transition-colors">
                <Share className="h-6 w-6" />
                <span className="text-sm font-medium">Share</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            Comments ({post.comments_count})
          </h2>
        </div>

        {/* Comment Form */}
        <div className="p-6 border-b border-gray-100">
          <CommentForm 
            postId={post.id} 
            onCommentAdded={handleCommentAdded}
          />
        </div>

        {/* Comments List */}
        <div className="p-6">
          <CommentList 
            postId={post.id}
            refreshTrigger={commentRefreshTrigger}
          />
        </div>
      </div>
    </div>
  );
}
