import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  apiRequest,
  clearSession,
  getToken,
  setSession,
  UNAUTHORIZED_EVENT,
} from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // `user` starts null: the session is only restored once `GET /api/auth/me`
  // has confirmed the stored token is still valid server-side.
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (getToken() ? "checking" : "ready"));

  const applySession = useCallback((token, nextUser) => {
    setSession(token, nextUser);
    setUser(nextUser);
    setStatus("ready");
  }, []);

  const logout = useCallback(async () => {
    try {
      // Revoke the bearer token server-side; ignore failures so local
      // logout always succeeds (the token is discarded either way).
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      /* already invalid/expired */
    }
    clearSession();
    setUser(null);
    setStatus("ready");
  }, []);

  // Restore the session from the stored bearer token.
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiRequest("/api/auth/me");
        if (cancelled) return;
        // Only a server-confirmed TENANT session is authenticated; the
        // stored user object alone is never trusted.
        if (data && data.user && data.user.role === "TENANT") {
          setUser(data.user);
        } else {
          clearSession();
          setUser(null);
        }
      } catch {
        // 401 already dispatched the unauthorized event; any other failure
        // (network/5xx/missing config) also drops the unverified session.
        if (!cancelled) {
          clearSession();
          setUser(null);
        }
      } finally {
        if (!cancelled) setStatus("ready");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Any 401 on an authenticated request tears the session down.
  useEffect(() => {
    function onUnauthorized() {
      clearSession();
      setUser(null);
      setStatus("ready");
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });
      const nextUser = data?.user ?? null;
      if (!nextUser) {
        throw new Error("Invalid response from server");
      }
      // This SPA only serves tenants: never persist a session otherwise.
      if (nextUser.role !== "TENANT") {
        throw new Error("This dashboard is only for tenant accounts");
      }
      applySession(data?.token, nextUser);
      return nextUser;
    },
    [applySession]
  );

  const register = useCallback(
    async ({ fullName, email, phone, password }) => {
      const data = await apiRequest("/api/auth/register", {
        method: "POST",
        body: {
          name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          role: "TENANT",
        },
        auth: false,
      });
      return data;
    },
    []
  );

  const value = useMemo(
    () => ({ user, status, login, logout, register }),
    [user, status, login, logout, register]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
