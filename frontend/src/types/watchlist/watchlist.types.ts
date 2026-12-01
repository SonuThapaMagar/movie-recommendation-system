export interface WatchlistMovie {
  movie_id: number;
  title: string;
  genres: string;
  poster_url: string | null;
  overview: string | null;
}

export interface WatchlistItem {
  id: number;
  movie: WatchlistMovie;
  created_at: string;
}
