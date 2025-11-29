import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { type User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (userData: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

  // 1. Check localStorage when the app first loads
  // We pass a function to useState. This function runs only ONCE when the app starts.
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user'); // Try to get user from "hard drive"
    if (savedUser) {
      return JSON.parse(savedUser); // If found, parse it and set it as the initial state
    }
    return null; // Otherwise, start as null (not logged in)
  });

  const login = (userData: User) => {
    setUser(userData);
    // 2. Save the user to localStorage when they log in
    // We convert the user object to a string because localStorage can only store strings.
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    // 3. Remove the user from localStorage when they log out
    localStorage.removeItem('user');
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};