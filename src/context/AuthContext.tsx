import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          if (userData.token) {
            const res = await api.get('/auth/me');
            const updatedUser = { ...res.data, token: userData.token };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
          } else {
            setUser(userData);
          }
        } catch (error) {
          console.error('Failed to fetch user profile', error);
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkLoggedIn();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
      toast.success('Logged in successfully');
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return null;
    }
  };

  const register = async (name, email, password) => {
    try {
      await api.post('/auth/register', { name, email, password });
      toast.success('Registered successfully. Check your email and verify before logging in.');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return false;
    }
  };

  const googleLogin = async (credential) => {
    try {
      const res = await api.post('/auth/google', { credential });
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
      toast.success('Logged in with Google');
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Google Login failed. Make sure your CLIENT_ID is configured.');
      return null;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    toast.success('Logged out');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
