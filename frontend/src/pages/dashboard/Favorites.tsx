import ConfirmDialog from "@/components/common/ConfirmDialog";
import MoviePagination from "@/components/common/MoviePagination";
import SavedMovieCard from "@/components/common/SavedMovieCard";
import { MOVIES_PER_PAGE } from "@/constant/genres.constant";
import { useFavorites } from "@/context/FavoritesContext";
import { getErrorMessage, notify } from "@/lib/notify";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Favorites = () => {
  const { favorites, isFavoritesLoading, removeFavorite } = useFavorites();
  const [currentPage, setCurrentPage] = useState(1);

  const [target, setTarget] = useState<{ id: number; title: string } | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const totalPages = Math.ceil(favorites.length / MOVIES_PER_PAGE);

  // Get favorites for the current page
  const paginatedFavorites = favorites.slice(
    (currentPage - 1) * MOVIES_PER_PAGE,
    currentPage * MOVIES_PER_PAGE,
  );

  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(favorites.length / MOVIES_PER_PAGE));

    if (currentPage > lastPage) {
      setCurrentPage(lastPage);
    }
  }, [favorites.length, currentPage]);

  const askToRemove = (id: number, title: string) => {
    setTarget({ id, title });
    setDialogOpen(true);
  };

  const confirmRemove = async () => {
    if (!target) return;

    try {
      setIsRemoving(true);
      await removeFavorite(target.id);
      notify.info("Removed from favorites", target.title);
      setDialogOpen(false);
    } catch (error) {
      // Dialog stays open so the user can retry or cancel
      notify.error("Could not remove movie", getErrorMessage(error));
    } finally {
      setIsRemoving(false);
    }
  };

  if (isFavoritesLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Loading your favorites...</p>
      </div>
    );
  }

  return (
    <section className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold">My Favorites</h1>

      {favorites.length === 0 ? (
        <div className="py-16 text-center">
          <h2 className="mb-2 text-xl font-semibold">No favorite movies yet</h2>

          <p className="mb-5 text-gray-500">
            Explore movies and add your favorites to see them here.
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {paginatedFavorites.map((favorite) => (
              <SavedMovieCard
                key={favorite.id}
                movie={favorite.movie}
                removeLabel="Remove from favorites"
                onRemove={() =>
                  askToRemove(favorite.movie.movie_id, favorite.movie.title)
                }
              />
            ))}
          </div>
          <p className="my-6 text-center text-sm text-muted-foreground">
            Showing {(currentPage - 1) * MOVIES_PER_PAGE + 1}–
            {Math.min(currentPage * MOVIES_PER_PAGE, favorites.length)} of{" "}
            {favorites.length} favorites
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
        title="Remove from favorites?"
        description={`"${target?.title ?? ""}" will be removed from your favorites. You can add it again anytime.`}
        isLoading={isRemoving}
        onConfirm={confirmRemove}
        onCancel={() => setDialogOpen(false)}
      />
    </section>
  );
};

export default Favorites;
