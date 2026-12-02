"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { PublicUser } from "@/lib/db/types";
import { dedupedGetJson, invalidateClientCache } from "@/lib/client-fetch";

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  setUser: (user: PublicUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  initialUser,
  children,
}: {
  initialUser: PublicUser | null;
  children: ReactNode;
}) {
  const [user, setUser] = useState<PublicUser | null>(initialUser);
  const [syncedInitial, setSyncedInitial] = useState<PublicUser | null>(initialUser);
  const [loading, setLoading] = useState(false);

  if (syncedInitial !== initialUser) {
    setSyncedInitial(initialUser);
    setUser(initialUser);
  }

  useEffect(() => {
    if (user?.preferences.language) {
      document.documentElement.lang = user.preferences.language;
      document.documentElement.dir = user.preferences.language === "ar" ? "rtl" : "ltr";
    } else {
      document.documentElement.lang = "en";
      document.documentElement.dir = "ltr";
    }
  }, [user?.preferences.language]);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const data = await dedupedGetJson<{ user: PublicUser | null }>("/api/auth/me", {
        ttlMs: 0,
        cacheStore: "no-store",
      });
      setUser(data.user);
    } catch {
      // ignore transient network failure
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    invalidateClientCache();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, setUser, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
