import { api } from "@/api/api";
import type { IApiResponse } from "@/types/api/api.types";
import type { UserProfile, UserUpdateRequest } from "@/types/user/user.types";

export const userService = {
  getProfile: () => api.get<IApiResponse<UserProfile>>("/api/users/me"),

  updateProfile: (data: UserUpdateRequest) =>
    api.patch<IApiResponse<UserProfile>>("/api/users/me", data),

  deleteAccount: async () => {
    const response = await api.delete<IApiResponse<null>>("/api/users/me");
    sessionStorage.removeItem("access_token");
    return response;
  },
};
