import { useFavorites } from "@/context/FavoritesContext";
import axios from "axios";
import { Link } from "react-router-dom";

const Favorites = () => {
  const { favorites, isFavoritesLoading, removeFavorite } = useFavorites();
  // Remove a movie from favorites
  const handleRemoveFavorite = async (movieId: number) => {
    try {
      await removeFavorite(movieId);
    } catch (error) {
      console.error("Failed to remove favorite:", error);

      if (axios.isAxiosError(error)) {
        alert(error.response?.data?.message || "Failed to remove this movie.");
      } else {
        alert("Something went wrong. Please try again.");
      }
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
    <section className="container mx-auto min-h-[60vh] px-4 py-10">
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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {favorites.map((favorite) => {
            const movie = favorite.movie;
            const movieId = movie.movie_id;

            return (
              <article
                key={favorite.id}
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
                    onClick={() => handleRemoveFavorite(movieId)}
                    className="w-full rounded-md border border-red-500 px-4 py-2 text-sm text-red-500 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove from Favorites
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

export default Favorites;
