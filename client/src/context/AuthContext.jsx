import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nexushr_token'));
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // Validate token on mount
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('nexushr_token');
      if (savedToken) {
        try {
          const { data } = await authService.getMe();
          setUser(data.data || data.user || data);
          setToken(savedToken);
        } catch {
          localStorage.removeItem('nexushr_token');
          localStorage.removeItem('nexushr_user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const { data } = await authService.login({ email, password });
      const responseData = data.data || data;
      const newToken = responseData.accessToken || responseData.token || data.token;
      const userData = responseData.user || responseData;

      localStorage.setItem('nexushr_token', newToken);
      localStorage.setItem('nexushr_user', JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
      toast.success('Welcome back! 🎉');
      return userData;
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nexushr_token');
    localStorage.removeItem('nexushr_user');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  const updateProfile = useCallback(async (data) => {
    try {
      const { data: response } = await authService.updateProfile?.(data) || {};
      const updated = response?.data || response?.user || data;
      setUser((prev) => ({ ...prev, ...updated }));
      localStorage.setItem('nexushr_user', JSON.stringify({ ...user, ...updated }));
      toast.success('Profile updated!');
    } catch (error) {
      toast.error('Failed to update profile');
      throw error;
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
