import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);
const storageKey = 'quizmaster-auth';

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth) {
      localStorage.setItem(storageKey, JSON.stringify(auth));
    } else {
      localStorage.removeItem(storageKey);
    }
  }, [auth]);

  useEffect(() => {
    const currentTheme = localStorage.getItem('quizmaster-theme') || 'light';
    document.body.classList.toggle('dark', currentTheme === 'dark');
  }, []);

  const login = useCallback(async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', payload);
      setAuth(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', payload);
      setAuth(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => setAuth(null), []);

  const refreshProfile = useCallback(async () => {
    const { data } = await api.get('/user/profile');
    setAuth((current) => (current ? { ...current, ...data } : current));
    return data;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.put('/user/profile', payload);
      setAuth((current) => (current ? { ...current, ...data } : current));
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme = document.body.classList.contains('dark') ? 'light' : 'dark';
    document.body.classList.toggle('dark', nextTheme === 'dark');
    localStorage.setItem('quizmaster-theme', nextTheme);
  }, []);

  const value = useMemo(
    () => ({
      auth,
      user: auth
        ? {
            _id: auth._id,
            name: auth.name,
            email: auth.email,
            role: auth.role,
            profileImage: auth.profileImage || '',
          }
        : null,
      token: auth?.token || null,
      isAuthenticated: Boolean(auth?.token),
      isAdmin: auth?.role === 'admin',
      loading,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
      toggleTheme,
    }),
    [auth, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
