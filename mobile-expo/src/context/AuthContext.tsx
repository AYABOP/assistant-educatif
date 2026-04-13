import React, { createContext, useEffect, useMemo, useState } from 'react';

import { authService } from '../services/api/authService';
import {
  clearToken,
  getStoredUser,
  getToken,
  saveStoredUser,
  saveToken,
} from '../services/storage/tokenStorage';
import type { LoginPayload, RegisterPayload, User } from '../types';

interface AuthContextValue {
  token: string | null;
  user: User | null;
  isBootstrapping: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface Props {
  children: React.ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const [storedToken, storedUser] = await Promise.all([getToken(), getStoredUser()]);
        if (!mounted) return;

        if (!storedToken) {
          setIsBootstrapping(false);
          return;
        }

        // Use locally stored auth state immediately so web boot does not stay blocked
        // on a network roundtrip before showing the protected area.
        setToken(storedToken);
        if (storedUser) {
          setUser(storedUser);
          setIsBootstrapping(false);
        }

        try {
          const freshUser = await authService.me(storedToken);
          if (!mounted) return;

          setToken(storedToken);
          setUser(freshUser);
          await saveStoredUser(freshUser);
        } catch {
          await clearToken();
          if (!mounted) return;
          setToken(null);
          setUser(null);
        } finally {
          if (mounted) setIsBootstrapping(false);
        }
      } catch {
        await clearToken();
        if (!mounted) return;
        setToken(null);
        setUser(null);
        setIsBootstrapping(false);
      }
    }

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isBootstrapping,
      async login(payload: LoginPayload) {
        const response = await authService.login(payload);
        setToken(response.access_token);
        setUser(response.user);
        await Promise.all([
          saveToken(response.access_token),
          saveStoredUser(response.user),
        ]);
      },
      async register(payload: RegisterPayload) {
        const response = await authService.register(payload);
        setToken(response.access_token);
        setUser(response.user);
        await Promise.all([
          saveToken(response.access_token),
          saveStoredUser(response.user),
        ]);
      },
      async logout() {
        setToken(null);
        setUser(null);
        await clearToken();
      },
    }),
    [token, user, isBootstrapping],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
