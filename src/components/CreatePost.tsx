'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { postsApi } from '@/lib/api';
import { Plus, Image, X } from 'lucide-react';

interface CreatePostProps {
  section: string;
  onPostCreated?: () => void;
  targetUserId?: number; // For profile posts
}

export default function CreatePost({ section, onPostCreated, targetUserId }: CreatePostProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moderationFeedback, setModerationFeedback] = useState<string | null>(null);
  const [analysisStep, setAnalysisStep] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{
    approved: boolean;
    reason: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
  });
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Map URL section format to backend section format
  const mapSectionToBackend = (urlSection: string): string => {
    switch (urlSection) {
      case 'committee':
        return 'esprit_committee';
      case 'club':
        return 'club';
      case 'lost-found':
        return 'lost_and_found';
      case 'colocation':
        return 'colocation';
      case 'profile':
        return 'profile';
      default:
        return urlSection;
    }
  };

  // Check if user can create posts in this section
  const canCreatePost = () => {
    if (!user) {
      console.log('CreatePost: No user found');
      return false;
    }
    
    const userRole = user.role;
    console.log('CreatePost: User role check', {
      section,
      userRole,
      username: user.username,
      canPostCommittee: userRole === 'committee_admin' || userRole === 'admin'
    });
    
    switch (section) {
      case 'committee':
        return userRole === 'committee_admin' || userRole === 'admin';
      case 'club':
        return userRole === 'club_manager' || userRole === 'admin';
      case 'lost-found':
      case 'colocation':
        return true; // Any authenticated user
      case 'profile':
        return targetUserId ? targetUserId === user.id : false; // Only profile owner
      default:
        return false;
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.content.trim()) return;

    setIsLoading(true);
    setError(null);
    setModerationFeedback(null);
    setAnalysisStep(null);
    setAnalysisResult(null);

    try {
      // Simulate AI analysis steps
      setAnalysisStep("🤖 AI is analyzing your content...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAnalysisStep("🔍 Checking content against section guidelines...");
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setAnalysisStep("📝 Evaluating tone and relevance...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAnalysisStep("⚖️ Making moderation decision...");
      await new Promise(resolve => setTimeout(resolve, 800));
      
      let response;
      
      response = await postsApi.createPost({
        section: mapSectionToBackend(section),
        title: formData.title.trim() || 'Untitled',
        content: formData.content,
        image: image || undefined,
        target_user: targetUserId || undefined,
      });

      if (response.error) {
        // Debug: Log the response to see what we're getting
        console.log('API Response:', response);
        console.log('Error Data:', response.errorData);
        
        // Handle moderation rejection
        if (response.errorData?.moderation_feedback) {
          setAnalysisStep("⚠️ AI suggests content adjustment");
          setAnalysisResult({ 
            approved: false, 
            reason: (response.errorData.non_field_errors as string[])?.[0] || 'Content does not meet section guidelines' 
          });
          setModerationFeedback(response.errorData.moderation_feedback as string);
          // Don't set error for moderation rejections - this is expected behavior
        } else {
          setAnalysisStep("❌ Analysis failed");
          setAnalysisResult({ 
            approved: false, 
            reason: 'System error during analysis' 
          });
          setError(response.error);
        }
        return;
      }

      // Show success result
      setAnalysisStep("✅ Post approved and published!");
      setAnalysisResult({ approved: true, reason: "Content meets section guidelines" });
      
      // Wait a moment to show success, then reset
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Reset form
      setFormData({ title: '', content: '' });
      setImage(null);
      setImagePreview(null);
      setIsOpen(false);
      setAnalysisStep(null);
      setAnalysisResult(null);
      
      if (onPostCreated) {
        onPostCreated();
      }
    } catch (err: unknown) {
      setAnalysisStep("❌ Analysis failed");
      setAnalysisResult({ 
        approved: false, 
        reason: 'System error during analysis' 
      });
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const canCreate = canCreatePost();
  console.log('CreatePost: Render check', {
    section,
    canCreate,
    user: user ? { username: user.username, role: user.role } : null
  });

  if (!canCreate) {
    console.log('CreatePost: Not rendering - user cannot create posts in this section');
    return null; // Don't show create post button if user can't create posts
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-full flex items-center space-x-3 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <div className="flex-shrink-0">
            <img
              src={user?.avatar_url || '/default-avatar.svg'}
              alt={user?.display_name || 'User'}
              className="h-10 w-10 rounded-full"
            />
          </div>
          <div className="flex-1 text-left">
            <span className="text-sm">What's on your mind?</span>
          </div>
          <Plus className="h-5 w-5" />
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center space-x-3">
            <img
              src={user?.avatar_url || '/default-avatar.svg'}
              alt={user?.display_name || 'User'}
              className="h-10 w-10 rounded-full"
            />
            <div>
              <p className="font-medium text-gray-900">{user?.display_name || user?.username}</p>
              <div className="flex items-center space-x-2">
                <p className="text-sm text-gray-500 capitalize">{section} post</p>
                <div className="flex items-center space-x-1 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  <span>AI Protected</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              name="title"
              placeholder="Title (optional)"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            
            <textarea
              name="content"
              placeholder="What's on your mind?"
              value={formData.content}
              onChange={handleChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-esprit-red focus:border-transparent resize-none"
              required
            />

            {imagePreview && (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1 hover:bg-opacity-70"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* AI Analysis Progress */}
            {analysisStep && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {analysisStep.includes("✅") ? (
                      <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    ) : analysisStep.includes("❌") ? (
                      <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-800">
                      {analysisStep}
                    </p>
                    {analysisStep.includes("🤖") && (
                      <div className="mt-2 w-full bg-blue-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Analysis Result */}
            {analysisResult && (
              <div className={`border rounded-md p-4 ${
                analysisResult.approved 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-orange-50 border-orange-200'
              }`}>
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {analysisResult.approved ? (
                      <svg className="h-6 w-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="h-6 w-6 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-sm font-medium ${
                      analysisResult.approved ? 'text-green-800' : 'text-orange-800'
                    }`}>
                      {analysisResult.approved ? '✅ POST APPROVED' : '⚠️ POST NEEDS ADJUSTMENT'}
                    </h3>
                    <p className={`mt-1 text-sm ${
                      analysisResult.approved ? 'text-green-700' : 'text-orange-700'
                    }`}>
                      {analysisResult.reason}
                    </p>
                    {!analysisResult.approved && (
                      <p className="mt-2 text-xs text-orange-600">
                        💡 Don't worry! This is just AI helping you post in the right place. Check the feedback below and try again.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="text-red-600 text-sm">{error}</div>
            )}

            {moderationFeedback && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Content Moderation Feedback
                    </h3>
                    <div className="mt-2 text-sm text-yellow-700 whitespace-pre-line">
                      {moderationFeedback}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 cursor-pointer">
                <Image className="h-5 w-5" />
                <span className="text-sm">Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setFormData({ title: '', content: '' });
                    setImage(null);
                    setImagePreview(null);
                    setError(null);
                    setModerationFeedback(null);
                    setAnalysisStep(null);
                    setAnalysisResult(null);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                {analysisResult && !analysisResult.approved ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAnalysisStep(null);
                      setAnalysisResult(null);
                      setModerationFeedback(null);
                      setError(null);
                    }}
                    className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
                  >
                    Try Again
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isLoading || !formData.content.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isLoading ? (
                      analysisStep ? (
                        <div className="flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span className="text-sm">Analyzing...</span>
                        </div>
                      ) : (
                        'Posting...'
                      )
                    ) : (
                      'Post'
                    )}
                  </button>
                )}
              </div>
            </div>
        </form>
      )}
    </div>
  );
}
