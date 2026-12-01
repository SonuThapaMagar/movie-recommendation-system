export interface FavoriteMovie {
  movie_id: number;
  title: string;
  genres: string;
  poster_url: string | null;
  overview: string | null;
}

export interface Favorite {
  id: number;
  movie: FavoriteMovie;
  created_at: string;
}
