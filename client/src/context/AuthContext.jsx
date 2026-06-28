import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  // Configure Axios defaults
  axios.defaults.baseURL = 'http://localhost:5000/api';
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const res = await axios.get('/auth/profile');
          setUser(res.data.user);
        } catch (error) {
          console.error('Error fetching auth user profile:', error);
          logout();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await axios.post('/auth/login', { email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      return { success: true };
    } catch (error) {
      return {
        success: false,
        isVerified: error.response?.data?.isVerified,
        email: error.response?.data?.email,
        message: error.response?.data?.message || 'Login failed. Please check credentials.'
      };
    }
  };

  const registerStudent = async (data) => {
    try {
      const res = await axios.post('/auth/register/student', data);
      return { success: true, email: res.data.email, otp: res.data.otp };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.'
      };
    }
  };

  const registerTutor = async (data) => {
    try {
      const res = await axios.post('/auth/register/tutor', data);
      return { success: true, email: res.data.email, otp: res.data.otp };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.'
      };
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      const res = await axios.post('/auth/verify-otp', { email, otp });
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Verification failed.'
      };
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateProfileDetails = async (data) => {
    try {
      const res = await axios.put('/auth/profile', data);
      setUser(res.data.user);
      return { success: true, profileDetails: res.data.profileDetails };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed.'
      };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      registerStudent,
      registerTutor,
      verifyOTP,
      logout,
      updateProfileDetails,
      setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};
