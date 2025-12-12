import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
  const response = await authService.login({ email, password });

  // Backend returns ApiResponse with data = { token: "...", tokenType: "Bearer" }
  // In your AuthController.login you returned new ApiResponse(true, "Login successful", loginResponse)
  const tokenObj = response.data.data; // LoginResponse
  const token = tokenObj.token;

  localStorage.setItem('token', token);

  // fetch current user
  const userResponse = await authService.getCurrentUser();
  const userData = userResponse.data; // UserDto directly
  localStorage.setItem('user', JSON.stringify(userData));

  setUser(userData);
  setIsAuthenticated(true);
  return userData;
};

  const register = async (userData) => {
    await authService.register(userData);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};