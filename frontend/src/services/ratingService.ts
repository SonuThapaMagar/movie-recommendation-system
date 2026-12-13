import { api } from "@/api/api";
import type { IApiResponse } from "@/types/api/api.types";
import type { RatingPayload, UserRating } from "@/types/rating/rating.types";

export const ratingService = {
  getMyRatings: () => api.get<IApiResponse<UserRating[]>>("/api/ratings/me"),

  getMovieRating: (movieId: number) =>
    api.get<IApiResponse<UserRating>>(`/api/ratings/${movieId}`),

  createOrUpdateRating: (movieId: number, data: RatingPayload) =>
    api.post<IApiResponse<UserRating>>(`/api/ratings/${movieId}`, data),

  updateRating: (movieId: number, data: RatingPayload) =>
    api.put<IApiResponse<UserRating>>(`/api/ratings/${movieId}`, data),

  deleteRating: (movieId: number) =>
    api.delete<IApiResponse<null>>(`/api/ratings/${movieId}`),
};
