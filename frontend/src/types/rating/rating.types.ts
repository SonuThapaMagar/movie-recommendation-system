export interface RatingMovie {
  movie_id: number;
  title: string;
  genres: string | null;
  poster_url: string | null;
}

export interface UserRating {
  rating_id: number;
  rating: number;
  timestamp: number | null;
  movie: RatingMovie;
}

export interface RatingPayload {
  rating: number;
}
