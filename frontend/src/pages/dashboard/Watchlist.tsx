import { useWatchlist } from "@/context/WatchlistContext";
import { useState } from "react";
import { Link } from "react-router-dom";

const Watchlist = () => {
  const { watchlist, isWatchlistLoading, removeFromWatchlist } = useWatchlist();

  const [removingId, setRemovingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Remove movie from watchlist
  const handleRemove = async (movieId: number) => {
    try {
      setRemovingId(movieId);
      setError(null);

      await removeFromWatchlist(movieId);
    } catch (err) {
      console.error("Failed to remove movie:", err);
      setError("Unable to remove movie. Please try again.");
    } finally {
      setRemovingId(null);
    }
  };

  // Loading state
  if (isWatchlistLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Loading your watchlist...</p>
      </div>
    );
  }

  return (
    <section className="container mx-auto min-h-[60vh] px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">My Watchlist</h1>

      {error && (
        <p role="alert" className="mb-5 rounded-md bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      {/* Empty state */}
      {watchlist.length === 0 ? (
        <div className="py-16 text-center">
          <h2 className="mb-2 text-xl font-semibold">
            Your watchlist is empty
          </h2>

          <p className="mb-5 text-gray-500">
            Save movies you want to watch later.
          </p>

          <Link
            to="/"
            className="inline-block rounded-md bg-primary px-5 py-2 text-white hover:opacity-90"
          >
            Explore Movies
          </Link>
        </div>
      ) : (
        /* Watchlist movies */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {watchlist.map((item) => {
            const movie = item.movie;
            const movieId = movie.movie_id;

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-lg border bg-card shadow-sm"
              >
                <Link to={`/movies/${movieId}`}>
                  {movie.poster_url ? (
                    <img
                      src={movie.poster_url}
                      alt={movie.title}
                      className="h-72 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-72 items-center justify-center bg-muted text-muted-foreground">
                      No poster available
                    </div>
                  )}
                </Link>

                <div className="space-y-3 p-4">
                  <Link
                    to={`/movies/${movieId}`}
                    className="block font-semibold hover:underline"
                  >
                    {movie.title}
                  </Link>

                  <p className="text-sm text-muted-foreground">
                    {movie.genres.split("|").join(", ")}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleRemove(movieId)}
                    disabled={removingId === movieId}
                    className="w-full rounded-md border border-red-500 px-4 py-2 text-sm text-red-500 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                  >
                    {removingId === movieId
                      ? "Removing..."
                      : "Remove from Watchlist"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Watchlist;
