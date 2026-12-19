import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { notificationApi } from '../api/client';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  unreadCount: number;
  setSession: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  refreshUnreadCount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('atlasstay_token'));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('atlasstay_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!localStorage.getItem('atlasstay_token')) {
      setUnreadCount(0);
      return;
    }
    try {
      const count = await notificationApi.getUnreadCount();
      setUnreadCount(count);
    } catch {
      setUnreadCount(0);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setUnreadCount(0);
      return;
    }
    refreshUnreadCount();
    const id = setInterval(refreshUnreadCount, 20000);
    return () => clearInterval(id);
  }, [token, refreshUnreadCount]);

  const setSession = (newToken: string, newUser: User) => {
    localStorage.setItem('atlasstay_token', newToken);
    localStorage.setItem('atlasstay_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const updateUser = (updated: User) => {
    localStorage.setItem('atlasstay_user', JSON.stringify(updated));
    setUser(updated);
  };

  const logout = () => {
    localStorage.removeItem('atlasstay_token');
    localStorage.removeItem('atlasstay_user');
    setToken(null);
    setUser(null);
    setUnreadCount(0);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, unreadCount, setSession, updateUser, logout, refreshUnreadCount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
