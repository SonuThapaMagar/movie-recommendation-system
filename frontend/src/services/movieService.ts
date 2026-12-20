import { api } from "@/api/api";
import type { Movie, MovieFilters, MovieResponse } from "@/types/movie";

export const movieServices = {
  getMovies: (
    limit: number,
    skip: number = 0,
    search?: string,
    genre?: string,
    filters?: MovieFilters,
  ) => {
    const params = new URLSearchParams();

    // Pagination
    params.append("limit", String(limit));
    params.append("skip", String(skip));

    // Search
    if (search?.trim()) {
      params.append("search", search.trim());
    }

    // Genre
    if (genre && genre !== "All") {
      params.append("genre", genre);
    }

    // Release year filters
    if (filters?.yearFrom !== undefined) {
      params.append("year_from", String(filters.yearFrom));
    }

    if (filters?.yearTo !== undefined) {
      params.append("year_to", String(filters.yearTo));
    }

    // Rating filters
    if (filters?.minRating !== undefined) {
      params.append("min_rating", String(filters.minRating));
    }

    if (filters?.maxRating !== undefined) {
      params.append("max_rating", String(filters.maxRating));
    }

    // Sorting
    if (filters?.sortBy) {
      params.append("sort_by", filters.sortBy);
    }

    if (filters?.sortOrder) {
      params.append("sort_order", filters.sortOrder);
    }

    return api.get<MovieResponse>(
      `/api/movies/get_movies?${params.toString()}`,
    );
  },

  getMovieById: (movieId: number) => api.get<Movie>(`/api/movies/${movieId}`),

  getPopularMovies: (limit: number = 20, skip: number = 0) =>
    api.get<MovieResponse>(`/api/movies/popular?limit=${limit}&skip=${skip}`),
};
