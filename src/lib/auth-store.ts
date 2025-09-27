import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from './api';

interface User {
  id: number;
  username: string;
  email: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  role: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;
}

interface AuthActions {
  login: (username: string, password: string) => Promise<boolean>;
  register: (userData: {
    username: string;
    email: string;
    password: string;
    display_name?: string;
    role?: 'student' | 'admin' | 'committee_admin' | 'club_manager';
  }, avatar?: File) => Promise<boolean>;
  logout: () => void;
  refreshAccessToken: () => Promise<boolean>;
  setUser: (user: User) => void;
  setUserFromToken: () => Promise<void>;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      isInitializing: true, // Add initialization state
      error: null,

      // Actions
      login: async (username: string, password: string) => {
        set({ isLoading: true, error: null });
        
        const { data, error } = await authApi.login({ username, password });
        
        if (error || !data) {
          set({ 
            isLoading: false, 
            error: error || 'Login failed',
            isAuthenticated: false 
          });
          return false;
        }

        // Store tokens
        set({
          accessToken: data.access,
          refreshToken: data.refresh,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });

        // Store tokens in localStorage for API client
        if (typeof window !== 'undefined') {
          localStorage.setItem('access_token', data.access);
          localStorage.setItem('refresh_token', data.refresh);
        }

        // Fetch user data
        await get().setUserFromToken();
        
        return true;
      },

      register: async (userData, avatar?: File) => {
        set({ isLoading: true, error: null });
        
        let response;
        
        if (avatar) {
          // Register with avatar using multipart/form-data
          const formData = new FormData();
          formData.append('username', userData.username);
          formData.append('email', userData.email);
          formData.append('password', userData.password);
          if (userData.display_name) formData.append('display_name', userData.display_name);
          formData.append('role', userData.role || 'student');
          if (avatar) {
            formData.append('avatar', avatar);
          }
          
          const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://127.0.0.1:8000/api';
          
          const headers: Record<string, string> = {};
          // Don't send Authorization header for registration

          try {
            // Debug: Log the form data being sent
            console.log('Registration data:', {
              username: userData.username,
              email: userData.email,
              display_name: userData.display_name,
              role: userData.role || 'student',
              hasAvatar: !!avatar
            });
            
            const registerResponse = await fetch(`${API_BASE}/auth/register/`, {
              method: 'POST',
              headers,
              body: formData,
            });

            if (!registerResponse.ok) {
              const errorData = await registerResponse.json().catch(() => ({}));
              console.error('Registration error:', {
                status: registerResponse.status,
                statusText: registerResponse.statusText,
                errorData
              });
              set({ 
                isLoading: false, 
                error: errorData.detail || errorData.message || `HTTP ${registerResponse.status}: ${registerResponse.statusText}` 
              });
              return false;
            }

            const data = await registerResponse.json();
            response = { data, error: null };
          } catch {
            set({ 
              isLoading: false, 
              error: 'Registration failed' 
            });
            return false;
          }
        } else {
          // Register without avatar
          response = await authApi.register(userData);
        }
        
        if (response.error || !response.data) {
          set({ 
            isLoading: false, 
            error: response.error || 'Registration failed' 
          });
          return false;
        }

        set({ isLoading: false, error: null });
        return true;
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null,
        });

        // Clear tokens from localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get();
        
        if (!refreshToken) {
          set({ isAuthenticated: false });
          return false;
        }

        const { data, error } = await authApi.refreshToken(refreshToken);
        
        if (error || !data) {
          set({ isAuthenticated: false });
          get().logout();
          return false;
        }

        set({ accessToken: data.access });
        
        // Update localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('access_token', data.access);
        }

        return true;
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      setUserFromToken: async () => {
        const { accessToken } = get();
        
        if (!accessToken) {
          console.log('No access token found, skipping user fetch');
          set({ isInitializing: false });
          return;
        }

        try {
          // Import usersApi here to avoid circular dependency
          const { usersApi } = await import('./api');
          const { data, error } = await usersApi.getMe();
          
          if (error || !data) {
            console.error('Failed to fetch user data:', error);
            // Don't clear auth state on error, just log it
            set({ isInitializing: false });
            return;
          }

          set({ user: data, isAuthenticated: true, isInitializing: false });
          console.log('User data restored from token');
        } catch (error) {
          console.error('Error fetching user data:', error);
          // Don't clear auth state on error, just log it
          set({ isInitializing: false });
        }
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        isInitializing: state.isInitializing,
      }),
    }
  )
);

// Initialize auth state from localStorage on app start
if (typeof window !== 'undefined') {
  // Use a more robust initialization
  const initializeAuth = () => {
    const accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');
    
    if (accessToken && refreshToken) {
      console.log('Restoring auth state from localStorage');
      
      // Set tokens in store first, then fetch user data
      useAuthStore.setState({
        accessToken,
        refreshToken,
        isAuthenticated: true,
      });
      
      // Fetch user data after a short delay to ensure store is updated
      setTimeout(() => {
        useAuthStore.getState().setUserFromToken();
      }, 100);
    } else {
      console.log('No auth tokens found in localStorage');
      useAuthStore.setState({ isInitializing: false });
    }
  };

  // Initialize immediately
  initializeAuth();
  
  // Also listen for storage events (in case of multiple tabs)
  window.addEventListener('storage', (e) => {
    if (e.key === 'access_token' || e.key === 'refresh_token') {
      initializeAuth();
    }
  });
}
