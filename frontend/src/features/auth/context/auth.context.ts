import { createContext } from "react";
import type { User, LoginRequest } from "../types/auth.types";

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionError: string | null;
  login: (request: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);