import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthUser, LoginCredentials } from '../types/auth';
import { LocalStoreManager } from '../services/storage';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  apiKey: string;
  apiBaseUrl: string;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  updateApiKey: (key: string) => void;
  updateApiBaseUrl: (url: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string>(LocalStoreManager.getAdminApiKey());
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(LocalStoreManager.getApiBaseUrl());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const savedSession = LocalStoreManager.getAuthSession();
      if (savedSession && savedSession.token && savedSession.user) {
        setUser(savedSession.user);
        setToken(savedSession.token);
      }
    } catch (e) {
      console.error('Failed to parse saved auth session', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 200));

    const email = credentials.email.trim().toLowerCase();
    const isEmailValid = email.length > 3;

    if (isEmailValid) {
      const authUser: AuthUser = {
        id: 'admin-namo-001',
        name: 'NAMO Hospitality Admin',
        email: credentials.email,
        role: 'SUPER_ADMIN',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      };
      const authToken = `namo_jwt_token_${Date.now()}`;

      setUser(authUser);
      setToken(authToken);

      LocalStoreManager.saveAuthSession({ user: authUser, token: authToken });
      setIsLoading(false);
      return true;
    }

    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    LocalStoreManager.clearAuthSession();
  };

  const updateApiKey = (key: string) => {
    setApiKey(key);
    LocalStoreManager.setAdminApiKey(key);
  };

  const updateApiBaseUrl = (url: string) => {
    setApiBaseUrl(url);
    LocalStoreManager.setApiBaseUrl(url);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        apiKey,
        apiBaseUrl,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        logout,
        updateApiKey,
        updateApiBaseUrl,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
