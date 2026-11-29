import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setToken, getToken, lockTabToken } from './api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    const initialTok = getToken();
    if (!initialTok) return;
    lockTabToken(initialTok);
    api.get('/auth/me')
      .then((d) => { setUser(d.user); setPermissions(d.permissions); })
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (username, password) => {
    const d = await api.post('/auth/login', { username, password });
    setToken(d.token);
    setUser(d.user);
    setPermissions(d.permissions);
    return d.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setPermissions([]);
  }, []);

  const can = useCallback((p) => user?.role === 'admin' || permissions.includes(p), [user, permissions]);

  return <AuthCtx.Provider value={{ user, permissions, loading, login, logout, can }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
