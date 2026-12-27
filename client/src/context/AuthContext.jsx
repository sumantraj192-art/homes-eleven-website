import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  getAdminMe,
  isApiConfigured,
  loginAdmin,
  logoutAdmin,
} from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(isApiConfigured && isAdminRoute);
  const [checked, setChecked] = useState(false);

  const checkSession = useCallback(async () => {
    if (!isApiConfigured) {
      setAdmin(null);
      setLoading(false);
      setChecked(true);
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
      setChecked(true);
    }
  }, []);

  // Only check admin session when visiting /admin* routes so public pages
  // never fire an unauthenticated GET /api/auth/me (eliminates 401 console errors).
  useEffect(() => {
    if (!isAdminRoute) {
      setLoading(false);
      return;
    }
    if (!checked) {
      checkSession();
    }
  }, [isAdminRoute, checked, checkSession]);

  const login = useCallback(async (email, password) => {
    const data = await loginAdmin({ email, password });
    setAdmin(data?.admin || null);
    setChecked(true);
    setLoading(false);
    return data?.admin || null;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      setAdmin(null);
      setChecked(true);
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
