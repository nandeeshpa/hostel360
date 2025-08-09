import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { ensureDefaultUsers, findUserByEmail, createUser, setAuthUser, getAuthUser } from '../utils/localStore';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'warden' | 'parent';
  hostelBlock?: string;
  roomNumber?: string;
  childName?: string;
  registerNumber?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (userData: any) => Promise<boolean>;
  logout: () => void;
  hasPermission: (module: string) => boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ROLE_PERMISSIONS = {
  student: [
    'leave-management', 'mission-entry', 'complaint-tracker', 'mess-feedback',
    'digital-id', 'emergency-alert', 'notice-board', 'peer-help', 'lost-and-found'
  ],
  warden: [
    'leave-management', 'attendance-monitoring', 'complaint-tracker', 'emergency-alert',
    'notice-board', 'daily-checklist', 'lost-and-found'
  ],
  parent: [
    'leave-management', 'attendance-monitoring', 'mess-feedback', 'emergency-alert', 'notice-board'
  ]
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Seed defaults on first load
    ensureDefaultUsers();
    const existing = getAuthUser();
    if (existing) setUser(existing as User);
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const found = findUserByEmail(email);
    if (!found || found.password !== password) return false;
    const { password: _, ...publicUser } = found as any;
    setAuthUser(publicUser);
    setUser(publicUser);
    return true;
  };

  const signup = async (userData: any): Promise<boolean> => {
    // Basic duplicate email check
    const existing = findUserByEmail(userData.email);
    if (existing) return false;
    const created = createUser({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: userData.role,
      hostelBlock: userData.hostelBlock,
      roomNumber: userData.roomNumber,
      childName: userData.childName,
      registerNumber: userData.registerNumber,
    });
    setAuthUser(created);
    setUser(created as User);
    return true;
  };

  const logout = () => {
    setAuthUser(null);
    setUser(null);
  };

  const hasPermission = (module: string): boolean => {
    if (!user) return false;
    return ROLE_PERMISSIONS[user.role].includes(module);
    };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, hasPermission, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}