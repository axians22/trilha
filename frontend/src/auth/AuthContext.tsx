import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { api, ApiError, UNAUTHENTICATED_EVENT } from '../lib/api.ts';
import type { Me } from '../lib/types.ts';

interface AuthState {
  me: Me | null;
  /** True until the first GET /api/me answers. */
  loading: boolean;
  /** The session ended by itself (a 401 while signed in), not by "Sair": the home page says so. */
  expired: boolean;
  /** Reloads the signed-in person; resolves with them, or null when signed out. */
  refresh: () => Promise<Me | null>;
  /** Ends the session. Rejects when the server could not be reached (the session is still alive then). */
  logout: () => Promise<void>;
}

interface State {
  me: Me | null;
  loading: boolean;
  expired: boolean;
  /** Bumped when a signed-in person leaves, so a /me that was in flight cannot bring them back. */
  epoch: number;
}

type Action = { type: 'loaded'; me: Me | null; epoch: number } | { type: 'signedOut' } | { type: 'expired' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'loaded':
      if (action.epoch !== state.epoch) return state;
      return { ...state, me: action.me, loading: false, expired: action.me ? false : state.expired };
    case 'signedOut':
      return { ...state, me: null, loading: false, expired: false, epoch: state.epoch + 1 };
    case 'expired':
      // A 401 while signed out (the first /me, a failed sign-in) changes nothing.
      return state.me ? { ...state, me: null, expired: true, epoch: state.epoch + 1 } : state;
  }
}

const INITIAL: State = { me: null, loading: true, expired: false, epoch: 0 };

/** GET /api/me: the person, or null without a session. Other failures are logged and read as signed out. */
async function fetchMe(): Promise<Me | null> {
  try {
    return await api<Me>('GET', '/me');
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 401) console.error(err);
    return null;
  }
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const { me, loading, expired, epoch } = state;

  const epochRef = useRef(epoch);
  useEffect(() => {
    epochRef.current = epoch;
  }, [epoch]);

  const refresh = useCallback(async () => {
    const startedIn = epochRef.current;
    const next = await fetchMe();
    dispatch({ type: 'loaded', me: next, epoch: startedIn });
    return next;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('POST', '/auth/logout');
    } catch (err) {
      // A session that was already gone is signed out all the same. Any other failure (no network) leaves the cookie
      // alive, so the screen must not pretend otherwise: the caller shows the error.
      if (!(err instanceof ApiError && err.status === 401)) throw err;
    }
    dispatch({ type: 'signedOut' });
  }, []);

  useEffect(() => {
    void refresh();
    const onUnauth = () => dispatch({ type: 'expired' });
    window.addEventListener(UNAUTHENTICATED_EVENT, onUnauth);
    return () => window.removeEventListener(UNAUTHENTICATED_EVENT, onUnauth);
  }, [refresh]);

  const value = useMemo(() => ({ me, loading, expired, refresh, logout }), [me, loading, expired, refresh, logout]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

/** The signed-in person, or null outside an AuthProvider (tests of a single screen) or before signing in. */
export function useOptionalMe(): AuthState['me'] | null {
  return use(AuthContext)?.me ?? null;
}

/** The whole auth state, or null outside an AuthProvider (tests of a single screen). */
export function useOptionalAuth(): AuthState | null {
  return use(AuthContext);
}

export function useAuth(): AuthState {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
