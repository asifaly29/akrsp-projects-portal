import React, { createContext, useContext, useState, useCallback } from 'react';
import { auth as authService } from './dataService';

const AuthContext = createContext(null);

export function AppAuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.me());

  const login = useCallback((email, password) => {
    const u = authService.login(email, password);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateMe = useCallback((data) => {
    const u = authService.updateMe(data);
    setUser(u);
    return u;
  }, []);

  const refresh = useCallback(() => setUser(authService.me()), []);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateMe, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAppAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAppAuth must be used within AppAuthProvider');
  return ctx;
}