import { apiClient } from "../../../shared/services/api-client";
import type {
  User,
  LoginRequest,
  RegisterRequest,
} from "../types/auth.types";

export const authService = {
  async register(request: RegisterRequest): Promise<User> {
    const response = await apiClient.post<User>(
      "/auth/register",
      request,
    );

    return response.data;
  },

  async login(request: LoginRequest): Promise<User> {
    const response = await apiClient.post<User>(
      "/auth/login",
      request,
    );

    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>("/auth/me");

    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },
};