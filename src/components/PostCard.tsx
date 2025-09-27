'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, MessageCircle, Share, MoreHorizontal, Trash2 } from 'lucide-react';
import { postsApi } from '@/lib/api';

interface PostCardProps {
  post: {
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
  };
  onLike?: (postId: number) => void;
  onUnlike?: (postId: number) => void;
  onDelete?: (postId: number) => void;
  currentUserId?: number;
}

export default function PostCard({ post, onLike, onUnlike, onDelete, currentUserId }: PostCardProps) {
  const [isLiking, setIsLiking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);

  const handleLike = async () => {
    if (isLiking) return;
    
    setIsLiking(true);
    try {
      if (post.is_liked && onUnlike) {
        await onUnlike(post.id);
      } else if (!post.is_liked && onLike) {
        await onLike(post.id);
      }
    } catch (error) {
      console.error('Failed to toggle like:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }
    
    setIsDeleting(true);
    try {
      await postsApi.deletePost(post.id);
      onDelete?.(post.id);
    } catch (error) {
      console.error('Failed to delete post:', error);
    } finally {
      setIsDeleting(false);
      setShowMenu(false);
    }
  };


  const isOwnPost = currentUserId === post.author.id;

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

  return (
    <article className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Link href={`/profile/${post.author.username}`}>
              <img
                src={post.author.avatar_url || '/default-avatar.png'}
                alt={post.author.display_name}
                className="h-10 w-10 rounded-full hover:opacity-80 transition-opacity"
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
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                {isOwnPost && (
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {isDeleting ? 'Deleting...' : 'Delete Post'}
                  </button>
                )}
                <button
                  onClick={() => setShowMenu(false)}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <Link href={`/posts/${post.id}`}>
          <h2 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600 transition-colors">
            {post.title}
          </h2>
        </Link>
        
        <p className="text-gray-700 mb-4 whitespace-pre-wrap">{post.content}</p>
        
        {post.image_url && (
          <div className="mb-4">
            <Image
              src={post.image_url}
              alt={post.title}
              width={600}
              height={400}
              className="w-full h-64 object-cover rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center space-x-2 transition-colors ${
                post.is_liked 
                  ? 'text-red-600' 
                  : 'text-gray-500 hover:text-red-600'
              } ${isLiking ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Heart className={`h-5 w-5 ${post.is_liked ? 'fill-current' : ''}`} />
              <span className="text-sm font-medium">{post.likes_count}</span>
            </button>
            
            <Link
              href={`/posts/${post.id}`}
              className="flex items-center space-x-2 text-gray-500 hover:text-blue-600 transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="text-sm font-medium">{post.comments_count}</span>
            </Link>
            
            <button className="flex items-center space-x-2 text-gray-500 hover:text-esprit-red transition-colors">
              <Share className="h-5 w-5" />
              <span className="text-sm font-medium">Share</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
