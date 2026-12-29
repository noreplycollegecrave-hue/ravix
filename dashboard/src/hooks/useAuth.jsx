import { useState, useEffect, createContext, useContext } from 'react';
import { authApi, setCsrfToken, unwrapData } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authApi
      .me()
      .then((res) => {
        const data = unwrapData(res);
        const isValidUser = data && typeof data === 'object' && Boolean(data.discordId || data.id || data.username);
        if (!isValidUser) {
          setCsrfToken(null);
          setUser(null);
          return;
        }
        if (data.csrfToken) {
          setCsrfToken(data.csrfToken);
        }
        setUser(data);
      })
      .catch(() => {
        setCsrfToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setCsrfToken(null);
      setUser(null);
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
