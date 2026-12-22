import MoviePagination from "@/components/common/MoviePagination";
import { MOVIES_PER_PAGE } from "@/constant/genres.constant";
import { useWatchlist } from "@/context/WatchlistContext";
import { getErrorMessage, notify } from "@/lib/notify";
import { Loader2, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Watchlist = () => {
  const { watchlist, isWatchlistLoading, removeFromWatchlist } = useWatchlist();

  const [removingId, setRemovingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(watchlist.length / MOVIES_PER_PAGE);

  // Get favorites for the current page
  const paginatedWatchlist = watchlist.slice(
    (currentPage - 1) * MOVIES_PER_PAGE,
    currentPage * MOVIES_PER_PAGE,
  );

  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(watchlist.length / MOVIES_PER_PAGE));

    if (currentPage > lastPage) {
      setCurrentPage(lastPage);
    }
  }, [watchlist.length, currentPage]);

  // Remove movie from watchlist
  const handleRemove = async (movieId: number) => {
    const title = watchlist.find((w) => w.movie.movie_id === movieId)?.movie
      .title;
    try {
      setRemovingId(movieId);
      setError(null);

      await removeFromWatchlist(movieId);
      notify.info("Removed from watchlist", title);
    } catch (err) {
      notify.error("Could not remove movie", getErrorMessage(err));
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
    <section className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
        <>
          {/* Watchlist movies */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {paginatedWatchlist.map((item) => {
              const movie = item.movie;
              const movieId = movie.movie_id;

              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm"
                >
                  <Link to={`/movies/${movieId}`}>
                    {movie.poster_url ? (
                      <img
                        src={movie.poster_url}
                        alt={movie.title}
                        className="aspect-[3/3] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[3/3] items-center justify-center bg-muted text-muted-foreground">
                        No poster available
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <Link
                      to={`/movies/${movieId}`}
                      className="line-clamp-2 font-semibold hover:underline"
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
                      className="mt-auto flex w-full items-center justify-center gap-2 rounded-md border border-red-600 py-2 text-sm text-red-600 transition hover:bg-red-600 hover:text-white cursor-pointer"
                    >
                      {removingId === movieId ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash size={16} />
                      )}
                      {removingId === movieId
                        ? "Removing..."
                        : "Remove from Watchlist"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="my-6 text-center text-sm text-muted-foreground">
            Showing {(currentPage - 1) * MOVIES_PER_PAGE + 1}–
            {Math.min(currentPage * MOVIES_PER_PAGE, watchlist.length)} of{" "}
            {watchlist.length} favorites
          </p>
          <MoviePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </section>
  );
};

export default Watchlist;
