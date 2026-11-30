import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as authApi from '../api/auth';
import { setUnauthorizedHandler, tokenStorage } from '../api/client';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(tokenStorage.get);

  const meQuery = useQuery({
    queryKey: authApi.authKeys.me,
    queryFn: authApi.fetchMe,
    enabled: token !== null,
    staleTime: Infinity,
  });

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  // Token expiré ou invalide : on vide la session, <RequireAuth> redirige vers /login.
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { token: newToken, user } = await authApi.login(email, password);
      tokenStorage.set(newToken);
      queryClient.setQueryData(authApi.authKeys.me, user);
      setToken(newToken);
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    // JWT sans état côté serveur : l'appel est informatif, la déconnexion est locale.
    authApi.logout().catch(() => undefined);
    clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: meQuery.data ?? null,
      isAuthenticated: token !== null,
      isLoading: token !== null && meQuery.isPending,
      login,
      logout,
    }),
    [meQuery.data, meQuery.isPending, token, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
