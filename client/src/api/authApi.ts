import { apiClient } from "./axiosClient";

export type UserRole = "NEEDY" | "DONOR" | "ADMIN";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, "ADMIN">;
}

export interface AuthResponse {
  user: AuthUser;
}

export const authApi = {
  login: async (payload: LoginRequest): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>(
      "/api/auth/login",
      payload
    );
    return data;
  },
  register: async (payload: RegisterRequest): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>(
      "/api/auth/register",
      payload
    );
    return data;
  },
  logout: async (): Promise<{ success: boolean }> => {
    const { data } = await apiClient.post<{ success: boolean }>(
      "/api/auth/logout"
    );
    return data;
  },
  me: async (): Promise<AuthResponse> => {
    const { data } = await apiClient.get<AuthResponse>("/api/auth/me");
    return data;
  }
};
