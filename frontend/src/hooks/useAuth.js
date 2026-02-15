import { useCallback, useMemo, useState } from "react";
import { fetchJson } from "../utils/api.js";

const tokenKey = "linkvault_token";
const userKey = "linkvault_user";

function readStored() {
  const token = localStorage.getItem(tokenKey) || "";
  const userRaw = localStorage.getItem(userKey);
  const user = userRaw ? JSON.parse(userRaw) : null;
  return { token, user };
}

export default function useAuth() {
  const [session, setSession] = useState(() => readStored());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isAuthenticated = useMemo(() => Boolean(session.token), [session.token]);

  const persist = useCallback((payload) => {
    localStorage.setItem(tokenKey, payload.token);
    localStorage.setItem(userKey, JSON.stringify(payload.user));
    setSession({ token: payload.token, user: payload.user });
  }, []);

  const login = useCallback(async (email, password) => {
    setError("");
    setLoading(true);
    try {
      const data = await fetchJson("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      persist(data);
      return true;
    } catch (err) {
      setError(err.message || "Login failed");
      return false;
    } finally {
      setLoading(false);
    }
  }, [persist]);

  const register = useCallback(async (email, password) => {
    setError("");
    setLoading(true);
    try {
      const data = await fetchJson("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      persist(data);
      return true;
    } catch (err) {
      setError(err.message || "Registration failed");
      return false;
    } finally {
      setLoading(false);
    }
  }, [persist]);

  const logout = useCallback(() => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    setSession({ token: "", user: null });
  }, []);

  return {
    token: session.token,
    user: session.user,
    isAuthenticated,
    error,
    loading,
    login,
    register,
    logout
  };
}
