import ConfirmDialog from "@/components/common/ConfirmDialog";
import MoviePagination from "@/components/common/MoviePagination";
import SavedMovieCard from "@/components/common/SavedMovieCard";
import { MOVIES_PER_PAGE } from "@/constant/genres.constant";
import { useWatchlist } from "@/context/WatchlistContext";
import { getErrorMessage, notify } from "@/lib/notify";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Watchlist = () => {
  const { watchlist, isWatchlistLoading, removeFromWatchlist } = useWatchlist();

  const [target, setTarget] = useState<{ id: number; title: string } | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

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

  const askToRemove = (id: number, title: string) => {
    setTarget({ id, title });
    setDialogOpen(true);
  };

  const confirmRemove = async () => {
    if (!target) return;

    try {
      setIsRemoving(true);
      await removeFromWatchlist(target.id);
      notify.info("Removed from watchlist", target.title);
      setDialogOpen(false);
    } catch (error) {
      notify.error("Could not remove movie", getErrorMessage(error));
    } finally {
      setIsRemoving(false);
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
            {paginatedWatchlist.map((item) => (
              <SavedMovieCard
                key={item.id}
                movie={item.movie}
                removeLabel="Remove from watchlist"
                onRemove={() =>
                  askToRemove(item.movie.movie_id, item.movie.title)
                }
              />
            ))}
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

      <ConfirmDialog
        open={dialogOpen}
        title="Remove from watchlist?"
        description={`"${target?.title ?? ""}" will be removed from your watchlist. You can add it again anytime.`}
        isLoading={isRemoving}
        onConfirm={confirmRemove}
        onCancel={() => setDialogOpen(false)}
      />
    </section>
  );
};

export default Watchlist;
