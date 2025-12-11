import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loginAsAdmin: () => void;
  loginAsUser: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Default to a regular user for better UX on first load
  const [user, setUser] = useState<User | null>({ id: 'u1', name: 'John Doe', role: 'USER' });

  const loginAsAdmin = () => {
    setUser({ id: 'a1', name: 'Admin User', role: 'ADMIN' });
  };

  const loginAsUser = () => {
    setUser({ id: 'u1', name: 'John Doe', role: 'USER' });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginAsAdmin, loginAsUser, logout }}>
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
