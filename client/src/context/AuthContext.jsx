import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getAdminMe,
  isApiConfigured,
  loginAdmin,
  logoutAdmin,
} from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(isApiConfigured);

  const checkSession = useCallback(async () => {
    if (!isApiConfigured) {
      setAdmin(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const data = await getAdminMe();
      setAdmin(data?.admin || null);
      return data?.admin || null;
    } catch {
      setAdmin(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = useCallback(async (email, password) => {
    const data = await loginAdmin({ email, password });
    setAdmin(data?.admin || null);
    return data?.admin || null;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      setAdmin(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
