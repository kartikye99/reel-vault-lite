import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const check = useCallback(async () => {
    if (!getToken()) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch('/admin/me');
      setAdmin(res.user);
    } catch {
      setToken('');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  const login = async (email, password) => {
    const res = await apiFetch('/admin/login', { method: 'POST', body: { email, password } });
    setToken(res.token);
    setAdmin(res.user);
    return res.user;
  };

  const logout = () => {
    setToken('');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, isAdmin: Boolean(admin), loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
