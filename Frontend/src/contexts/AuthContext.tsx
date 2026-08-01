import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { LimsUser, LimsRole } from '../types';
import { authService } from '../services/auth.service';
import { tokenStorage } from '../api/axios';

interface AuthContextType {
  user: LimsUser | null;
  role: LimsRole | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  switchRole: (role: LimsRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeRole = (role: string): 'admin' | 'analyst' | 'requester' => {
  const r = role.toLowerCase();
  if (r === 'administrator' || r === 'admin') return 'admin';
  if (r === 'laboratory' || r === 'analyst') return 'analyst';
  return 'requester';
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LimsUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Initial load: restore session from local storage if tokens exist
    const token = tokenStorage.getAccessToken();
    const savedUser = localStorage.getItem('lims_current_user');
    
    if (token && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser({
          ...parsed,
          role: normalizeRole(parsed.role)
        });
        setAccessToken(token);
      } catch (e) {
        console.error('Failed to parse saved user session', e);
        tokenStorage.clearTokens();
        localStorage.removeItem('lims_current_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });
      const normalizedUser = {
        ...response.user,
        role: normalizeRole(response.user.role)
      };
      setUser(normalizedUser);
      setAccessToken(response.accessToken);
      localStorage.setItem('lims_current_user', JSON.stringify(normalizedUser));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setAccessToken(null);
      localStorage.removeItem('lims_current_user');
      setIsLoading(false);
    }
  };

  const switchRole = (newRole: LimsRole) => {
    // Allows switching roles for local UI demos
    if (user) {
      const normalized = normalizeRole(newRole);
      const updatedUser = { ...user, role: normalized };
      setUser(updatedUser);
      localStorage.setItem('lims_current_user', JSON.stringify(updatedUser));
    }
  };

  const role = user ? user.role : null;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        accessToken,
        isAuthenticated,
        isLoading,
        login,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
