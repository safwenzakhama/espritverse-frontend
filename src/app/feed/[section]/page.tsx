'use client';

import { useFeed } from '@/hooks/useFeed';
import PostCard from '@/components/PostCard';
import CreatePost from '@/components/CreatePost';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface FeedPageProps {
  params: Promise<{
    section: string;
  }>;
}

export default function FeedPage({ params }: FeedPageProps) {
  const [section, setSection] = useState<string>('');
  
  useEffect(() => {
    params.then(({ section }) => {
      setSection(section);
    });
  }, [params]);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  // Only call useFeed when section is loaded
  const { posts, isLoading, error, loadMore, hasNextPage, likePost, unlikePost, refresh } = useFeed(section);

  const handlePostDeleted = (postId: number) => {
    // Refresh the entire page to update all UI elements
    window.location.reload();
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const getSectionTitle = (section: string) => {
    switch (section) {
      case 'committee':
        return 'Committee';
      case 'club':
        return 'Club';
      case 'lost-found':
        return 'Lost & Found';
      case 'colocation':
        return 'Colocation';
      default:
        return section;
    }
  };

  const getSectionDescription = (section: string) => {
    switch (section) {
      case 'committee':
        return 'Official announcements and updates from the ESPRIT committee';
      case 'club':
        return 'Student clubs, activities, and events';
      case 'lost-found':
        return 'Lost items and found treasures in the campus';
      case 'colocation':
        return 'Find roommates and housing opportunities';
      default:
        return '';
    }
  };

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  if (!section) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-esprit-red"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {getSectionTitle(section)}
        </h1>
        <p className="text-gray-600">
          {getSectionDescription(section)}
        </p>
      </div>

      {/* Create Post */}
      <div className="mb-6">
        <CreatePost 
          section={section} 
          onPostCreated={() => window.location.reload()}
        />
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && posts.length === 0 && (
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {posts.length === 0 && !isLoading && !error && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
          <p className="text-gray-600 mb-6">
            Be the first to share something in the {getSectionTitle(section)} section!
          </p>
          <button className="bg-esprit-red text-white px-6 py-3 rounded-lg hover:bg-esprit-dark-red transition-colors">
            Create Post
          </button>
        </div>
      )}

      {/* Posts */}
      {posts.length > 0 && (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={likePost}
              onUnlike={unlikePost}
              onDelete={handlePostDeleted}
              currentUserId={user?.id}
            />
          ))}
          
          {/* Load More Button */}
          {hasNextPage && (
            <div className="text-center">
              <button
                onClick={loadMore}
                disabled={isLoading}
                className="bg-esprit-red text-white px-6 py-3 rounded-lg hover:bg-esprit-dark-red disabled:opacity-50 transition-colors"
              >
                {isLoading ? 'Loading...' : 'Load More Posts'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
