import { useAuthStore } from '@/lib/auth-store';

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    isInitializing,
    error,
    login,
    register,
    logout,
    setUser,
    setError,
    clearError,
  } = useAuthStore();

  return {
    user,
    isAuthenticated,
    isLoading,
    isInitializing,
    error,
    login,
    register,
    logout,
    setUser,
    setError,
    clearError,
  };
};
