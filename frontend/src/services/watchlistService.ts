import { api } from "@/api/api";
import type { IApiResponse } from "@/types/api/api.types";
import type { WatchlistItem } from "@/types/watchlist/watchlist.types";

export const watchlistService = {
  getWatchlist: () => api.get<IApiResponse<WatchlistItem[]>>("/api/watchlist"),

  addToWatchlist: (movieId: number) =>
    api.post<IApiResponse<WatchlistItem>>(`/api/watchlist/${movieId}`),

  removeFromWatchlist: (movieId: number) =>
    api.delete<IApiResponse<null>>(`/api/watchlist/${movieId}`),
};
