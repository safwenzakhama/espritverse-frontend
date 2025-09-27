'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { usersApi } from '@/lib/api';
import { Edit, Save, X, Camera } from 'lucide-react';

export default function ProfilePage() {
  const { user, isAuthenticated, setUser } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    display_name: '',
    bio: '',
  });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (user) {
      setFormData({
        display_name: user.display_name || '',
        bio: user.bio || '',
      });
    }
  }, [isAuthenticated, user, router]);

  const handleEdit = () => {
    setIsEditing(true);
    setError(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      display_name: user?.display_name || '',
      bio: user?.bio || '',
    });
    setError(null);
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let response;
      
      if (avatar) {
        // Upload with avatar
        const formDataToSend = new FormData();
        formDataToSend.append('display_name', formData.display_name);
        formDataToSend.append('bio', formData.bio);
        formDataToSend.append('avatar', avatar);
        
        response = await usersApi.updateProfileWithAvatar(formDataToSend);
      } else {
        // Update without avatar
        response = await usersApi.updateProfile({
          display_name: formData.display_name,
          bio: formData.bio,
        });
      }

      if (response.error) {
        setError(response.error);
        return;
      }

      if (response.data) {
        setUser({
          ...response.data,
          email: user?.email || '', // Preserve existing email
        });
        setIsEditing(false);
        setAvatar(null);
        setAvatarPreview(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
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

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAvatar = () => {
    setAvatar(null);
    setAvatarPreview(null);
  };

  if (!isAuthenticated || !user) {
    return null; // Will redirect
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {/* Profile Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                {isEditing ? (
                  <div className="relative">
                    <img
                      src={avatarPreview || user.avatar_url || '/default-avatar.svg'}
                      alt={user.display_name}
                      className="h-20 w-20 rounded-full object-cover"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={removeAvatar}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ) : (
                  <img
                    src={user.avatar_url || '/default-avatar.svg'}
                    alt={user.display_name}
                    className="h-20 w-20 rounded-full object-cover"
                  />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {user.display_name || user.username}
                </h1>
                <p className="text-gray-600">@{user.username}</p>
                <span className="inline-block px-2 py-1 bg-esprit-red text-white text-xs rounded-full mt-2">
                  {user.role}
                </span>
              </div>
            </div>
            
            {!isEditing ? (
              <button
                onClick={handleEdit}
                className="flex items-center space-x-2 bg-esprit-red text-white px-4 py-2 rounded-lg hover:bg-esprit-dark-red transition-colors"
              >
                <Edit className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCancel}
                  className="flex items-center space-x-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
                <button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="flex items-center space-x-2 bg-esprit-red text-white px-4 py-2 rounded-lg hover:bg-esprit-dark-red disabled:opacity-50 transition-colors"
                >
                  {isLoading ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>{isLoading ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-6">
          {isEditing ? (
            <div className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-600">{error}</p>
                </div>
              )}

              <div>
                <label htmlFor="display_name" className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name
                </label>
                <input
                  id="display_name"
                  name="display_name"
                  type="text"
                  value={formData.display_name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-esprit-red focus:border-transparent"
                  placeholder="Enter your display name"
                />
              </div>

              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={4}
                  value={formData.bio}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-esprit-red focus:border-transparent resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {user.bio || 'No bio available'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Email</h4>
                  <p className="text-gray-600">{user.email}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Role</h4>
                  <span className="inline-block px-2 py-1 bg-esprit-red text-white text-sm rounded-full">
                    {user.role}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
