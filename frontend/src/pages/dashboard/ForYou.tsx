import MovieCard from "@/components/custom/MovieCard";
import MovieCardSkeleton from "@/components/custom/MovieCardSkeleton";
import { recommendationService } from "@/services/recommendationService";
import type { PersonalizedRecommendedMovie } from "@/types/movie";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

const ForYou = () => {
  const [movies, setMovies] = useState<PersonalizedRecommendedMovie[]>([]);
  const [recommendationType, setRecommendationType] = useState<
    "popular" | "personalized" | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response =
        await recommendationService.getPersonalizedRecommendations();

      setMovies(response.data.recommendations);
      setRecommendationType(response.data.recommendation_type);
    } catch (error) {
      setMovies([]);
      setRecommendationType(null);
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
          {recommendationType === "popular"
            ? "Explore popular movies loved by the WatchNext community. Rate movies to receive personalized recommendations."
            : "Discover movies selected for you based on your rating history and preferences."}
        </p>
      </section>

      {/* Loading state */}
      {isLoading && (
        <div
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          aria-busy="true"
          aria-label="Loading movies"
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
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
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {recommendationType === "popular"
              ? "Popular Movies"
              : "Recommended for you"}
          </h2>

          <span className="text-sm text-muted-foreground">
            {movies.length} movies
          </span>
        </div>
        {!isLoading && !error && movies.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((movie) => (
              <MovieCard
                key={movie.movie_id}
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
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
export default ForYou;
