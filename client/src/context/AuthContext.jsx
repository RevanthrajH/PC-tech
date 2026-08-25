import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pc_builder_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('pc_builder_access_token') || null);
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('pc_builder_refresh_token') || null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [loading, setLoading] = useState(false);

  // Set default authorization header whenever accessToken changes
  useEffect(() => {
    if (accessToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [accessToken]);

  // Save/remove tokens in localStorage
  const updateTokens = useCallback((access, refresh) => {
    setAccessToken(access);
    if (access) localStorage.setItem('pc_builder_access_token', access);
    else localStorage.removeItem('pc_builder_access_token');

    if (refresh !== undefined) {
      setRefreshToken(refresh);
      if (refresh) localStorage.setItem('pc_builder_refresh_token', refresh);
      else localStorage.removeItem('pc_builder_refresh_token');
    }
  }, []);

  const saveUserData = useCallback((userData) => {
    setUser(userData);
    if (userData) localStorage.setItem('pc_builder_user', JSON.stringify(userData));
    else localStorage.removeItem('pc_builder_user');
  }, []);

  // Axios Response Interceptor for Token Refresh
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          refreshToken &&
          !originalRequest.url?.includes('/api/auth/login') &&
          !originalRequest.url?.includes('/api/auth/register') &&
          !originalRequest.url?.includes('/api/auth/refresh')
        ) {
          originalRequest._retry = true;
          try {
            const res = await axios.post('/api/auth/refresh', { refreshToken });
            const newAccess = res.data.accessToken;
            const newRefresh = res.data.refreshToken;
            updateTokens(newAccess, newRefresh);
            if (res.data.user) saveUserData(res.data.user);

            originalRequest.headers['Authorization'] = `Bearer ${newAccess}`;
            return axios(originalRequest);
          } catch (refreshErr) {
            // Invalidate on refresh failure
            logout();
            return Promise.reject(refreshErr);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [refreshToken, updateTokens, saveUserData]);

  // Authentication API Methods
  const loginUser = async (email, password) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      updateTokens(res.data.accessToken, res.data.refreshToken);
      saveUserData(res.data.user);
      setIsAuthModalOpen(false);
      setLoading(false);
      return { success: true, user: res.data.user };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.details || err.response?.data?.message || 'Login failed';
      const isUnverified = err.response?.status === 403 || message.includes('verify your email');
      return { success: false, message, isUnverified };
    }
  };

  const registerUser = async (name, email, password, phone) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/register', { name, email, password, phone });
      setLoading(false);
      return {
        success: true,
        message: res.data.message || 'Registration successful! Please check your email for verification link.',
        user: res.data.user,
        requiresVerification: true
      };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.details || err.response?.data?.message || 'Registration failed';
      return { success: false, message };
    }
  };

  const resendVerificationEmail = async (email) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/resend-verification', { email });
      setLoading(false);
      return { success: true, message: res.data.message };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.details || err.response?.data?.message || 'Failed to resend verification email';
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      if (refreshToken) {
        await axios.post('/api/auth/logout', { refreshToken });
      }
    } catch (err) {
      console.warn('Logout API error:', err);
    } finally {
      saveUserData(null);
      updateTokens(null, null);
    }
  };

  const forgotPassword = async (email) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/forgot-password', { email });
      setLoading(false);
      return {
        success: true,
        message: res.data.message,
        resetToken: res.data.resetToken
      };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.details || err.response?.data?.message || 'Failed to process request';
      return { success: false, message };
    }
  };

  const resetPassword = async (token, newPassword) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/reset-password', { token, newPassword });
      setLoading(false);
      return { success: true, message: res.data.message };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.details || err.response?.data?.message || 'Failed to reset password';
      return { success: false, message };
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/api/user/profile');
      saveUserData(res.data.user);
      return { success: true, user: res.data.user };
    } catch (err) {
      return { success: false, message: 'Failed to fetch user profile' };
    }
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const res = await axios.put('/api/user/profile', profileData);
      saveUserData(res.data.user);
      setLoading(false);
      return { success: true, user: res.data.user, message: res.data.message };
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.details || err.response?.data?.message || 'Failed to update profile';
      return { success: false, message };
    }
  };

  const fetchActivityLogs = async () => {
    try {
      const res = await axios.get('/api/user/activity');
      return { success: true, logs: res.data.activityLogs || [] };
    } catch (err) {
      return { success: false, logs: [] };
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await axios.get('/api/user/sessions');
      return { success: true, sessions: res.data.sessions || [] };
    } catch (err) {
      return { success: false, sessions: [] };
    }
  };

  const revokeSession = async (sessionId) => {
    try {
      const res = await axios.delete(`/api/user/sessions/${sessionId}`);
      return { success: true, message: res.data.message };
    } catch (err) {
      return { success: false, message: 'Failed to revoke session' };
    }
  };

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <AuthContext.Provider value={{
      user,
      accessToken,
      refreshToken,
      isAuthModalOpen,
      authMode,
      loading,
      setAuthMode,
      setIsAuthModalOpen,
      openAuthModal,
      loginUser,
      registerUser,
      resendVerificationEmail,
      logout,
      forgotPassword,
      resetPassword,
      fetchProfile,
      updateProfile,
      fetchActivityLogs,
      fetchSessions,
      revokeSession
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
