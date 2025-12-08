import React, { useEffect, useState } from 'react';
import { authService, type AuthResponse } from '../services/auth.service';
import { AuthContext } from './AuthContext';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const userFromLocalStorage = JSON.parse(localStorage.getItem('user') || '{}');
  const [user, setUser] = useState<AuthResponse['user'] | null>(userFromLocalStorage);
  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setLoading(true);
    const response = await authService.login({ email, password });
    localStorage.setItem('token', response.access_token);
    localStorage.setItem('user', JSON.stringify(response.user));
    setUser(response.user);
    setLoading(false);
  };

  useEffect(() => {
    console.log('loading', loading);
    console.log('user', user);
  }, [loading, user])

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};


