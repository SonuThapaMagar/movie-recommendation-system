export interface Movie {
  movieId: number;
  title: string;
  genres: string;
  poster_url: string | null;

  tmdb_id?: number | null;
  rating?: number | null;
  overview?: string | null;
  release_date?: string | null;
}

export interface MovieResponse {
  count: number;
  movies: Movie[];
}

export interface RecommendedMovie {
  movie_id: number;
  title: string;
  genres: string;
  poster_url: string | null;
  rating: number | null;
  overview: string | null;
  release_date: string | null;
  similarity_score: number;
}

export interface RecommendationResponse {
  movie_id: number;
  count: number;
  recommendations: RecommendedMovie[];
}

export interface PersonalizedRecommendedMovie {
  movie_id: number;
  title: string;
  genres: string;
  poster_url: string | null;
  overview: string | null;
  rating: number | null;
  release_date: string | null;
  predicted_rating: number;
}

export interface PersonalizedRecommendationResponse {
  user_id: number;
  total: number;
  recommendation_type: "popular" | "personalized";
  recommendations: PersonalizedRecommendedMovie[];
}
