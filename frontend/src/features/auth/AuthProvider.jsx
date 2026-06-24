import { useCallback, useEffect, useMemo, useState } from 'react';
import { getApiErrorMessage, refreshAccessToken } from '../../lib/api';
import { tokenStore } from '../../lib/tokenStore';
import { getMe, login as loginRequest, logout as logoutRequest } from './authApi';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState('');

  const loadCurrentUser = useCallback(async () => {
    const token = tokenStore.getAccessToken() ?? (await refreshAccessToken());

    if (!token) {
      setUser(null);
      setStatus('guest');
      return null;
    }

    try {
      const currentUser = await getMe();
      setUser(currentUser);
      setStatus('authenticated');
      return currentUser;
    } catch {
      tokenStore.clearAccessToken();
      setUser(null);
      setStatus('guest');
      return null;
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = useCallback(
    async (payload) => {
      setError('');
      const result = await loginRequest(payload);
      setUser(result.user);
      setStatus('authenticated');
      return result.user;
    },
    [],
  );

  const logout = useCallback(async () => {
    setError('');

    try {
      await logoutRequest();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      tokenStore.clearAccessToken();
      setUser(null);
      setStatus('guest');
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      error,
      isAuthenticated: status === 'authenticated',
      isChecking: status === 'checking',
      login,
      logout,
      reloadUser: loadCurrentUser,
      clearError: () => setError(''),
    }),
    [error, loadCurrentUser, login, logout, status, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
