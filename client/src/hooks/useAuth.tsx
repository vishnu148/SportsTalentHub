import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAuthToken, setAuthToken, getQueryFn } from '@/lib/queryClient';

interface User {
  id: string;
  role: 'athlete' | 'coach' | 'admin';
  full_name: string;
  email?: string;
  phone: string;
  phone_verified: boolean;
  bio?: string;
  profile_image_url?: string;
  location?: string;
}

interface AuthContextType {
  user: User | null;
  profile: any | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing token on mount
  useEffect(() => {
    const token = getAuthToken();
    setIsAuthenticated(!!token);
  }, []);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['/api/users/me'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: isAuthenticated,
  });

  const login = (token: string) => {
    setAuthToken(token);
    setIsAuthenticated(true);
    refetch();
  };

  const logout = () => {
    setAuthToken(null);
    setIsAuthenticated(false);
  };

  const value: AuthContextType = {
    user: data?.user || null,
    profile: data?.profile || null,
    isLoading: isAuthenticated && isLoading,
    isAuthenticated,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}