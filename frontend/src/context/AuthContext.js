import React, { createContext, useState, useCallback, useEffect } from 'react';
import { authService } from '../services/api';
import notificationService from '../services/notificationService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize user from token on mount
  useEffect(() => {
    const initializeUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const response = await authService.getCurrentUser();
          setUser(response.data.user);
          setToken(storedToken);
          setIsAuthenticated(true);
          
          // Initialize notifications after successful authentication
          notificationService.initialize(storedToken);
        } catch (error) {
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          setToken(null);
          setUser(null);
          setIsAuthenticated(false);
          
          // Disconnect notifications on auth failure
          notificationService.disconnect();
        }
      } else {
        setIsAuthenticated(false);
        // Disconnect notifications if no token
        notificationService.disconnect();
      }
      setLoading(false);
    };

    initializeUser();
  }, []);

  const login = useCallback(async (email, password, role) => {
    setLoading(true);
    try {
      const loginData = { email, password, role };
      const response = await authService.login(loginData);
      const { token: authToken, user: loggedInUser } = response.data;

      localStorage.setItem('token', authToken);
      localStorage.setItem('role', loggedInUser?.role || role);
      setToken(authToken);
      setUser(loggedInUser);
      setIsAuthenticated(true);
      
      // Initialize notifications after successful login
      notificationService.initialize(authToken);
      
      setLoading(false);
      return { success: true, user: loggedInUser };
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);
      setLoading(false);
      
      // Disconnect notifications on login failure
      notificationService.disconnect();
      
      return { success: false, error: error.response?.data?.message || 'Invalid credentials' };
    }
  }, []);

  const register = useCallback(async (name, email, password, role, hostelId) => {
    setLoading(true);
    try {
      const response = await authService.register({ name, email, password, role, hostelId });
      const { token: authToken, user: registeredUser } = response.data;
      localStorage.setItem('token', authToken);
      localStorage.setItem('role', registeredUser?.role || role);
      setToken(authToken);
      setUser(registeredUser);
      setIsAuthenticated(true);
      return { success: true, user: registeredUser };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Registration failed' };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    
    // Disconnect notifications on logout
    notificationService.disconnect();
  }, []);

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
