import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../api/endpoints';
import { ApiError, UNAUTHORIZED_EVENT } from '../api/client';
import type { AuthResponse, ChangePasswordPayload, UserSummary } from '../types/api';
import { clearSession, readSession, writeSession } from '../utils/session';

interface AuthContextValue {
  user: UserSummary | null;
  initializing: boolean;
  isAdmin: boolean;
  signIn: (auth: AuthResponse) => void;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(() => readSession()?.user ?? null);
  const [initializing, setInitializing] = useState<boolean>(() => readSession() !== null);

  const signIn = useCallback((auth: AuthResponse) => {
    const session = { token: auth.token, user: auth.user };
    writeSession(session);
    setUser(auth.user);
    setInitializing(false);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // The local session is cleared regardless; the server may already be unreachable.
    } finally {
      clearSession();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const current = readSession();
    const fresh = await authApi.me();
    if (current) {
      writeSession({ token: current.token, user: fresh });
    }
    setUser(fresh);
  }, []);

  const changePassword = useCallback(
    async (payload: ChangePasswordPayload) => {
      const response = await authApi.changePassword(payload);
      signIn(response);
    },
    [signIn]
  );

  // Validate a cached session once on boot. Network failures keep the cached
  // user signed in; only an explicit 401 destroys the session.
  useEffect(() => {
    const stored = readSession();
    if (!stored) {
      setInitializing(false);
      return;
    }

    let active = true;
    authApi
      .me()
      .then((fresh) => {
        if (!active) return;
        writeSession({ token: stored.token, user: fresh });
        setUser(fresh);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          clearSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Any expired/revoked token discovered by the API client ends the session.
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
      setUser(null);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      isAdmin: user?.roles.includes('ROLE_ADMIN') ?? false,
      signIn,
      signOut,
      refreshUser,
      changePassword,
    }),
    [user, initializing, signIn, signOut, refreshUser, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
