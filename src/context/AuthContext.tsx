import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import type { ReactNode } from 'react';
import type { LoginPayload, User, PermissionNode } from 'src/types/auth';
import * as authService from 'src/lib/authService';

/* ------------------------------------------------------------------ */
/*  Context shape                                                      */
/* ------------------------------------------------------------------ */

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  permissions: PermissionNode[];
  login: (payload: LoginPayload, options?: authService.LoginOptions) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/* ------------------------------------------------------------------ */
/*  Provider                                                           */
/* ------------------------------------------------------------------ */

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<PermissionNode[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const isAuthenticated = user !== null && token !== null;

  /* ---- Initialize token from browser storage on mount ---- */
  useEffect(() => {
    authService.initializeToken();
    const savedToken = authService.getStoredToken();
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  /* ---- Rehydrate session on mount ---- */
  useEffect(() => {
    let cancelled = false;

    async function rehydrate(): Promise<void> {
      try {
        const currentUser = await authService.getCurrentUser();
        if (!cancelled) {
          setUser(currentUser);
          const userPermissions = currentUser?.role?.permissions?.map(
            (p) => p.node
          ) ?? [];
          setPermissions(userPermissions);
        }
      } catch (err) {
        // No valid session — clear token and user
        if (!cancelled) {
          setUser(null);
          setToken(null);
          setPermissions([]);
          authService.clearStoredToken();
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void rehydrate();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---- Login ---- */
  const login = useCallback(
    async (payload: LoginPayload, options?: authService.LoginOptions): Promise<void> => {
      const { user: authenticatedUser, token: newToken } =
        await authService.login(payload, options);
      
      const userPermissions = authenticatedUser?.role?.permissions?.map(
        (p) => p.node
      ) ?? [];

      setUser(authenticatedUser);
      setToken(newToken);
      setPermissions(userPermissions);
    },
    []
  );

  /* ---- Logout ---- */
  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setToken(null);
      setPermissions([]);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        permissions,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx === null) {
    throw new Error('useAuth must be used within an <AuthProvider>');
  }
  return ctx;
}
