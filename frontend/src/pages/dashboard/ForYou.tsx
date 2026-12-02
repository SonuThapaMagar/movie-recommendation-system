import MovieCard from "@/components/custom/MovieCard";
import { recommendationService } from "@/services/recommendationService";
import type { PersonalizedRecommendedMovie } from "@/types/movie";
import { RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

const ForYou = () => {
  const [movies, setMovies] = useState<PersonalizedRecommendedMovie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response =
        await recommendationService.getPersonalizedRecommendations();

      setMovies(response.data.recommendations);
    } catch (error) {
      console.error("Failed to fetch personalized recommendations:", error);
      setError("Unable to load your recommendations. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page heading */}
      <section className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="text-primary" size={24} />

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            For You
          </h1>
        </div>

        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Discover movies selected for you based on your rating history and
          preferences.
        </p>
      </section>

      {/* Loading state */}
      {isLoading && (
        <div className="flex min-h-60 items-center justify-center">
          <div className="text-center">
            <RefreshCw
              className="mx-auto mb-3 animate-spin text-primary"
              size={30}
            />

            <p className="text-sm text-muted-foreground">
              Finding movies you might love...
            </p>
          </div>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="mb-4 text-sm text-red-700">{error}</p>

          <button
            onClick={fetchRecommendations}
            className="cursor-pointer rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && movies.length === 0 && (
        <div className="rounded-xl border border-border p-10 text-center">
          <Sparkles className="mx-auto mb-4 text-muted-foreground" size={36} />

          <h2 className="mb-2 text-lg font-semibold">No recommendations yet</h2>

          <p className="mb-5 text-sm text-muted-foreground">
            Rate some movies first so we can discover what you enjoy.
          </p>
        </div>
      )}

      {/* Recommendations */}
      {!isLoading && !error && movies.length > 0 && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recommended for you</h2>

            <span className="text-sm text-muted-foreground">
              {movies.length} movies
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((movie) => (
              <div key={movie.movie_id} className="relative">
                {/* Predicted rating */}
                <div className="absolute right-2 top-2 z-10 rounded-md bg-black/80 px-2 py-1 text-xs font-semibold text-white">
                  <span className="text-yellow-400">★</span>{" "}
                  {movie.predicted_rating.toFixed(2)} predicted
                </div>

                <MovieCard
                  movie={{
                    movieId: movie.movie_id,
                    title: movie.title,
                    genres: movie.genres,
                    poster_url: movie.poster_url,
                    rating: movie.rating,
                    overview: movie.overview,
                    release_date: movie.release_date,
                  }}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
export default ForYou;
