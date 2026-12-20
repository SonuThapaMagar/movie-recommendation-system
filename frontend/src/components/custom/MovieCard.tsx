import { useAuth } from "@/context/AuthContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useWatchlist } from "@/context/WatchlistContext";
import type { Movie } from "@/types/movie";
import { Bookmark, Heart, Star } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

interface MovieCardProps {
  movie: Movie;
  recommendationScore?: number;
  recommendationLabel?: string;
}

const MovieCard = ({
  movie,
  // recommendationScore,
  // recommendationLabel,
}: MovieCardProps) => {
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();

  const { isFavorite, addFavorite, removeFavorite, isFavoritesLoading } =
    useFavorites();

  const {
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    isWatchlistLoading,
  } = useWatchlist();

  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);
  const [isUpdatingWatchlist, setIsUpdatingWatchlist] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Convert the genre string into an array
  const genres = movie.genres
    .split("|")
    .filter((genre) => genre !== "(no genres listed)");

  //Extract release year
  const releaseYear = movie.release_date
    ? movie.release_date.slice(0, 4)
    : null;

  const favorited = isFavorite(movie.movieId);
  const inWatchlist = isInWatchlist(movie.movieId);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setIsUpdatingFavorite(true);
      setError(null);

      if (favorited) {
        await removeFavorite(movie.movieId);
      } else {
        await addFavorite(movie.movieId);
      }
    } catch (err) {
      console.error("Favorite action failed:", err);
      setError("Unable to update favorite. Please try again.");
    } finally {
      setIsUpdatingFavorite(false);
    }
  };

  // Toggle watchlist status
  const handleToggleWatchlist = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setIsUpdatingWatchlist(true);
      setError(null);

      if (inWatchlist) {
        await removeFromWatchlist(movie.movieId);
      } else {
        await addToWatchlist(movie.movieId);
      }
    } catch (err) {
      console.error("Watchlist action failed:", err);
      setError("Unable to update watchlist. Please try again.");
    } finally {
      setIsUpdatingWatchlist(false);
    }
  };

  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-[#D5D9DE] bg-white shadow-sm transition-shadow hover:shadow-md">
      {" "}
      {/* Favorite button */}
      <button
        type="button"
        onClick={handleToggleFavorite}
        disabled={isUpdatingFavorite || isFavoritesLoading}
        aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={favorited}
        title={favorited ? "Remove from favorites" : "Add to favorites"}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        <Heart
          size={20}
          className={favorited ? "fill-red-500 text-red-500" : "text-gray-600"}
        />
      </button>
      {/* Watchlist button */}
      <button
        type="button"
        onClick={handleToggleWatchlist}
        disabled={isUpdatingWatchlist || isWatchlistLoading}
        aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        aria-pressed={inWatchlist}
        title={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        className="absolute right-3 top-14 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 disabled:opacity-50 cursor-pointer"
      >
        <Bookmark
          size={20}
          className={
            inWatchlist ? "fill-blue-600 text-blue-600" : "text-gray-600"
          }
        />
      </button>
      <Link to={`/movies/${movie.movieId}`} className="flex flex-1 flex-col">
        {/* Movie placeholder */}
        <div className="aspect-[3/4] shrink-0 overflow-hidden bg-[#E0EDF7]">
          {movie.poster_url ? (
            <img
              src={movie.poster_url}
              alt={`${movie.title} poster`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-4xl font-bold text-primary">
                {movie.title.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Movie information */}
        <div className="flex flex-1 flex-col p-3">
          <h3 className="line-clamp-2 text-sm font-semibold text-primary">
            {movie.title}
          </h3>

          <div className="mt-auto">
            {/* Rating + year */}
            <div className="mt-1.5 flex min-h-5 items-center gap-2 text-xs text-[#64717C]">
              {movie.rating != null && (
                <div className="flex items-center gap-1 font-semibold text-[#242A30]">
                  <Star size={16} className="fill-yellow-400 text-yellow-400" />
                  {typeof movie.rating === "number" &&
                  Number.isFinite(movie.rating)
                    ? movie.rating.toFixed(1)
                    : Number.isFinite(Number(movie.rating))
                      ? Number(movie.rating).toFixed(1)
                      : "N/A"}
                </div>
              )}

              {movie.rating != null && releaseYear && (
                <span aria-hidden="true">·</span>
              )}

              {/* Release year */}
              {releaseYear && <span>{releaseYear}</span>}
            </div>

            {/* Genres */}
            <div className="flex min-h-8 flex-wrap gap-1 pt-2">
              {genres.slice(0, 2).map((genre) => (
                <span
                  key={genre}
                  className="rounded bg-[#E0EDF7] px-2 py-1 text-xs text-[#00619D]"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Link>
      {/* Favorite action error */}
      {error && (
        <p role="alert" className="px-3 pb-3 text-xs text-red-600">
          {error}
        </p>
      )}
    </article>
  );
};

export default MovieCard;
