'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AdminUser } from '@/types/admin';
import { AdminService } from '@/services/api';

interface AuthContextType {
  user: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  accessDeniedError: string | null;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  logout: () => void;
  clearAccessDenied: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessDeniedError, setAccessDeniedError] = useState<string | null>(null);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Hydrate auth state from localStorage/sessionStorage
    const storedToken = localStorage.getItem('pctech_admin_token') || sessionStorage.getItem('pctech_admin_token');
    const storedUserStr = localStorage.getItem('pctech_admin_user') || sessionStorage.getItem('pctech_admin_user');

    if (storedToken && storedUserStr) {
      try {
        const parsedUser: AdminUser = JSON.parse(storedUserStr);
        if (parsedUser.role === 'ADMIN') {
          setToken(storedToken);
          setUser(parsedUser);
        } else {
          setAccessDeniedError('403 Access Denied: Admin privileges required.');
          logout();
        }
      } catch (err) {
        logout();
      }
    }
    setIsLoading(false);
  }, []);

  // Inactivity Timer
  useEffect(() => {
    if (!user || !token) return;

    let timer: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        alert('You have been logged out due to 15 minutes of inactivity for security.');
        logout();
      }, INACTIVITY_TIMEOUT);
    };

    const events = ['mousemove', 'keydown', 'scroll', 'click'];
    events.forEach(evt => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach(evt => window.removeEventListener(evt, resetTimer));
    };
  }, [user, token]);

  const login = async (email: string, password: string, remember: boolean) => {
    setIsLoading(true);
    setAccessDeniedError(null);
    try {
      const response = await AdminService.login({ email, password });
      const { user: userData, accessToken } = response.data;

      // STRICT RBAC CHECK: Role = ADMIN
      if (userData.role !== 'ADMIN') {
        setAccessDeniedError('403 Access Denied: Only users with Role = ADMIN can access the Admin Dashboard.');
        setIsLoading(false);
        throw new Error('403 Access Denied: Admin privileges required.');
      }

      setUser(userData);
      setToken(accessToken);

      const storage = remember ? localStorage : sessionStorage;
      storage.setItem('pctech_admin_token', accessToken);
      storage.setItem('pctech_admin_user', JSON.stringify(userData));

      router.push('/');
    } catch (error: any) {
      setIsLoading(false);
      if (error.message?.includes('403')) throw error;
      const msg = error.response?.data?.message || 'Invalid admin credentials';
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('pctech_admin_token');
    localStorage.removeItem('pctech_admin_user');
    sessionStorage.removeItem('pctech_admin_token');
    sessionStorage.removeItem('pctech_admin_user');
    if (pathname !== '/login') {
      router.push('/login');
    }
  };

  const clearAccessDenied = () => setAccessDeniedError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        accessDeniedError,
        login,
        logout,
        clearAccessDenied
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
