import { api } from "@/api/api";
import type { IApiResponse } from "@/types/api/api.types";
import type {
  AuthToken,
  AuthUser,
  LoginRequest,
  UserRegisterRequest,
} from "@/types/auth/auth.types";

export const authService = {
  register: (userData: UserRegisterRequest) =>
    api.post<IApiResponse<AuthUser>>("/api/auth/register", userData),

  login: async (credentials: LoginRequest) => {
    const response = await api.post<IApiResponse<AuthToken>>(
      "/api/auth/login",
      credentials,
    );
    const token = response.data.data.access_token;
    sessionStorage.setItemItem("access_token", token);
    return response;
  },

  getCurrentUser: () => api.get<IApiResponse<AuthUser>>("/api/auth/me"),

  logout: () => {
    sessionStorage.removeItem("access_token");
  },
};
