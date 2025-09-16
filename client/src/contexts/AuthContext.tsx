import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAuthToken, setAuthToken } from "@/lib/queryClient";
import type { User, AthleteProfile, CoachProfile } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  profile: AthleteProfile | CoachProfile | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const queryClient = useQueryClient();

  // Check if user is authenticated on app load
  useEffect(() => {
    const token = getAuthToken();
    setIsAuthenticated(!!token);
  }, []);

  // Fetch user and profile data if authenticated
  const { data: userData, isLoading } = useQuery({
    queryKey: ['/api/users/me'],
    enabled: isAuthenticated,
    retry: false,
    queryFn: async () => {
      const res = await fetch('/api/users/me', {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          // Token is invalid, clear it
          setAuthToken(null);
          setIsAuthenticated(false);
        }
        throw new Error('Failed to fetch user');
      }

      return res.json();
    },
  });

  const user = userData?.user || null;
  const profile = userData?.profile || null;

  const login = (token: string) => {
    setAuthToken(token);
    setIsAuthenticated(true);
    queryClient.invalidateQueries();
  };

  const logout = () => {
    setAuthToken(null);
    setIsAuthenticated(false);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoading,
        login,
        logout,
        isAuthenticated,
      }}
    >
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