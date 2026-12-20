import { api } from "@/api/api";
import type { Movie, MovieResponse } from "@/types/movie";

export const movieServices = {
  getMovies: (
    limit: number,
    skip: number = 0,
    search?: string,
    genre?: string,
  ) => {
    const params = new URLSearchParams();

    params.append("limit", String(limit));
    params.append("skip", String(skip));

    if (search) params.append("search", search);
    if (genre && genre !== "All") params.append("genre", genre);

    return api.get<MovieResponse>(
      `/api/movies/get_movies?${params.toString()}`,
    );
  },

  getMovieById: (movieId: number) => api.get<Movie>(`/api/movies/${movieId}`),

  getPopularMovies: (limit: number = 20, skip: number = 0) =>
    api.get<MovieResponse>(`/api/movies/popular?limit=${limit}&skip=${skip}`),
};
