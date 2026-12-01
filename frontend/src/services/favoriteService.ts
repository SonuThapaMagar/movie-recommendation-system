import { api } from "@/api/api";
import type { IApiResponse } from "@/types/api/api.types";
import type { Favorite } from "@/types/favorite/favorite.types";

export const favoriteService = {
  getFavorites: () => api.get<IApiResponse<Favorite[]>>("/api/favorites"),
  addFavorite: (movieId: number) =>
    api.post<IApiResponse<Favorite>>(`/api/favorites/${movieId}`),
  removeFavorite: (movieId: number) =>
    api.delete<IApiResponse<null>>(`/api/favorites/${movieId}`),
};
