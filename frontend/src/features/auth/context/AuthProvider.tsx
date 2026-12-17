import { useEffect, useState, type ReactNode } from "react";

import { AuthContext } from "./auth.context";
import { authService } from "../services/auth.service";
import type { User, LoginRequest } from "../types/auth.types";

import { ApiError } from "../../../shared/types/api-error";
import { apiClient } from "../../../shared/services/api-client";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(
    null,
  );

  const [sessionAttempt, setSessionAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    const interceptorId = apiClient.interceptors.response.use(
      (response) => response,

      (error: unknown) => {
        if (
          active &&
          error instanceof ApiError &&
          error.status === 401
        ) {
          setUser(null);
          setSessionError(null);
        }

        return Promise.reject(error);
      },
    );

    return () => {
      active = false;
      apiClient.interceptors.response.eject(interceptorId);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession(): Promise<void> {
      try {
        const currentUser = await authService.getCurrentUser();

        if (active) {
          setUser(currentUser);
          setSessionError(null);
        }
      } catch (error: unknown) {
        if (!active) return;

        setUser(null);

        if (error instanceof ApiError && error.status === 401) {
          setSessionError(null);
        } else {
          setSessionError(
            "No fue posible verificar la sesión.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      active = false;
    };
  }, [sessionAttempt]);

  async function login(request: LoginRequest): Promise<void> {
    const authenticatedUser = await authService.login(request);

    setUser(authenticatedUser);
    setSessionError(null);
  }

  async function logout(): Promise<void> {
    try {
      await authService.logout();
    } catch (error: unknown) {
      if (!(error instanceof ApiError && error.status === 401)) {
        throw error;
      }
    }

    setUser(null);
    setSessionError(null);
  }

  function refreshSession(): void {
    setIsLoading(true);
    setSessionError(null);
    setSessionAttempt((previous) => previous + 1);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        sessionError,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}