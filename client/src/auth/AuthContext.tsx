import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { wsClient } from '../apollo';
import type { MeFieldsFragment } from '../gql/graphql';
import { ME } from '../graphql/auth';
import { clearToken, getToken, setToken } from './token';

type AuthState = {
  user: MeFieldsFragment | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useApolloClient();
  const [token, setTokenState] = useState<string | null>(() => getToken());

  const { data, loading, error } = useQuery(ME, { skip: !token });

  const login = useCallback(
    async (newToken: string) => {
      setToken(newToken);
      setTokenState(newToken);
      wsClient.terminate(); // reconnect the socket with the new token
      // Different user → different data. Refetch everything with the new token.
      await client.resetStore();
    },
    [client],
  );

  const logout = useCallback(async () => {
    clearToken();
    setTokenState(null);
    wsClient.terminate();
    // Wipe cached data so the next user can't see the previous user's data.
    await client.clearStore();
  }, [client]);

  // An invalid or expired token makes `me` fail → log out
  useEffect(() => {
    if (error) void logout();
  }, [error, logout]);

  // Lets non-React code (like the error link) trigger a logout
  useEffect(() => {
    const onForcedLogout = () => void logout();
    window.addEventListener('auth:logout', onForcedLogout);
    return () => window.removeEventListener('auth:logout', onForcedLogout);
  }, [logout]);

  const value = useMemo<AuthState>(
    () => ({
      user: token ? (data?.me ?? null) : null,
      loading: Boolean(token) && loading,
      login,
      logout,
    }),
    [token, data, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
