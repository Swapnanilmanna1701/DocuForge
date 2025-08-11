import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { setAuthToken, getAuthToken, removeAuthToken } from "@/lib/auth";
import { User } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Check if user is authenticated on app load
  const {
    data: userData,
    isLoading: isLoadingUser,
    error,
  } = useQuery({
    queryKey: ["/api/auth/me"],
    enabled: !!getAuthToken() && !isInitialized,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        await apiRequest("POST", "/api/auth/logout");
      } catch (error) {
        // Even if the logout request fails, we still want to clear local auth
        console.warn("Logout request failed, but clearing local authentication");
      }
    },
    onSettled: () => {
      // Clear auth regardless of success/failure
      handleLogout();
    },
  });

  const handleLogout = () => {
    setUser(null);
    removeAuthToken();
    queryClient.clear();
    queryClient.invalidateQueries();
  };

  const login = (userData: User, token: string) => {
    setUser(userData);
    setAuthToken(token);
    queryClient.invalidateQueries();
    setIsInitialized(true);
  };

  const logout = () => {
    logoutMutation.mutate();
  };

  // Handle auth state on mount and when userData changes
  useEffect(() => {
    if (userData && typeof userData === 'object' && 'user' in userData) {
      setUser((userData as any).user as User);
      setIsInitialized(true);
    } else if (error) {
      // If there's an error (like 401), clear auth
      handleLogout();
      setIsInitialized(true);
    } else if (!getAuthToken()) {
      // No token, user is not authenticated
      setIsInitialized(true);
    }
  }, [userData, error]);

  // Set up auth state persistence
  useEffect(() => {
    const token = getAuthToken();
    if (token && !user && !isLoadingUser && isInitialized) {
      // Token exists but no user data and not loading, might be expired
      if (error) {
        handleLogout();
      }
    }
  }, [user, isLoadingUser, error, isInitialized]);

  const value: AuthContextType = {
    user,
    isLoading: isLoadingUser || !isInitialized,
    login,
    logout,
    isAuthenticated: !!user,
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Hook for protected routes
export function useRequireAuth() {
  const { user, isLoading } = useAuth();
  
  useEffect(() => {
    if (!isLoading && !user) {
      // Redirect to login or show auth modal
      // This could be implemented based on your routing strategy
    }
  }, [user, isLoading]);

  return { user, isLoading };
}

// Hook for checking specific permissions
export function usePermissions() {
  const { user } = useAuth();

  const canCreateDocuments = !!user;
  const canEditDocuments = !!user;
  const canDeleteDocuments = !!user;
  const canExportDocuments = !!user;

  return {
    canCreateDocuments,
    canEditDocuments,
    canDeleteDocuments,
    canExportDocuments,
  };
}
