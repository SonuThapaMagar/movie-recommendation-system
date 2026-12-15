import MoviePagination from "@/components/custom/MoviePagination";
import { MOVIES_PER_PAGE } from "@/constant/genres.constant";
import { useFavorites } from "@/context/FavoritesContext";
import axios from "axios";
import { Loader2, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Favorites = () => {
  const { favorites, isFavoritesLoading, removeFavorite } = useFavorites();
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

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

  // Remove a movie from favorites
  const handleRemoveFavorite = async (movieId: number) => {
    try {
      setRemovingId(movieId);
      await removeFavorite(movieId);
    } catch (error) {
      console.error("Failed to remove favorite:", error);

      if (axios.isAxiosError(error)) {
        alert(error.response?.data?.message || "Failed to remove this movie.");
      } else {
        alert("Something went wrong. Please try again.");
      }
    } finally {
      setRemovingId(null);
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
            {paginatedFavorites.map((favorite) => {
              const movie = favorite.movie;
              const movieId = movie.movie_id;
              const isRemoving = removingId === movieId;
              return (
                <article
                  key={favorite.id}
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
                      onClick={() => handleRemoveFavorite(movieId)}
                      disabled={isRemoving}
                      className="mt-auto flex w-full items-center justify-center gap-2 rounded-md border border-red-600 py-2 text-sm text-red-600 transition hover:bg-red-600 hover:text-white cursor-pointer"
                    >
                      {isRemoving ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash size={16} />
                      )}
                      {isRemoving ? "Removing..." : "Remove from Favorites"}
                    </button>
                  </div>
                </article>
              );
            })}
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
    </section>
  );
};

export default Favorites;
