import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

// Helper functions
const isAuthenticated = () => {
  return !!localStorage.getItem('ft_token');
};

const getCurrentUser = () => {
  const userData = localStorage.getItem('ft_user_data');
  return userData ? JSON.parse(userData) : null;
};

const logout = () => {
  localStorage.removeItem('ft_token');
  localStorage.removeItem('ft_user_data');
};

// Check if user has a fitness goal set
const hasFitnessGoal = (user) => {
  return user?.fitnessGoal?.goal && user?.fitnessGoal?.title;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCurrentUser());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('ft_token');
      if (token) {
        try {
          const response = await authAPI.getCurrentUser();
          setUser(response.user);
        } catch (error) {
          console.error('Failed to get current user:', error);
          logout();
        }
      }
      setReady(true);
    };

    initializeAuth();
  }, []);

  const login = async (payload) => {
    const res = await authAPI.login(payload);
    setUser(res.user);
    return res;
  };

  const signup = async (payload) => {
    const res = await authAPI.signup(payload);
    setUser(res.user);
    return res;
  };

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    const res = await authAPI.updateProfile(profileData);
    setUser(res.user);
    return res;
  };

  const updateFitnessGoal = async (fitnessGoal) => {
    const res = await authAPI.updateFitnessGoal(fitnessGoal);
    setUser(res.user);
    return res;
  };

  const value = useMemo(() => ({ 
    user, 
    authenticated: isAuthenticated(), 
    hasFitnessGoal: hasFitnessGoal(user),
    login, 
    signup, 
    logout: handleLogout,
    updateProfile,
    updateFitnessGoal,
    ready 
  }), [user, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}


