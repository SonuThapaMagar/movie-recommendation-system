import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { recommendationService } from "@/services/recommendationService";
import type { RecommendedMovie } from "@/types/movie";
import { Star } from "lucide-react";
import MovieCardSkeleton from "./MovieCardSkeleton";

interface RecommendedMoviesProps {
  movieId: number;
}

const RecommendedMovies = ({ movieId }: RecommendedMoviesProps) => {
  const [movies, setMovies] = useState<RecommendedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await recommendationService.getMovieRecommendations(
          movieId,
          10,
        );

        setMovies(response.data.recommendations);
      } catch (error) {
        console.error("Recommendation error:", error);
        setError("Unable to load recommendations.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [movieId]);

  if (loading) {
    return (
      <section
        className="mt-8"
        aria-busy="true"
        aria-label="Loading recommendations"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  if (movies.length === 0) {
    return <p>No recommendations available.</p>;
  }

  return (
    <section className="mt-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
        {movies.map((movie) => {
          // Extract genres for this movie
          const genres = movie.genres
            .split("|")
            .filter((genre) => genre !== "(no genres listed)");

          // Extract release year
          const releaseYear = movie.release_date
            ? movie.release_date.slice(0, 4)
            : null;

          const hasRating =
            movie.rating != null && Number.isFinite(Number(movie.rating));
          return (
            <Link
              key={movie.movie_id}
              to={`/movies/${movie.movie_id}`}
              className="flex flex-col overflow-hidden rounded-lg border border-[#D5D9DE] bg-white shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
            >
              {/* Movie Poster */}
              <div className="aspect-[3/4] shrink-0 overflow-hidden bg-[#E0EDF7]">
                <img
                  src={movie.poster_url || "/placeholder-movie.png"}
                  alt={movie.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Movie Information */}
              <div className="flex flex-1 flex-col p-3">
                <h3 className="line-clamp-2 text-sm font-semibold text-primary">
                  {movie.title}
                </h3>

                <div className="mt-1.5 flex items-center gap-2 text-xs text-[#64717C]">
                  {hasRating && (
                    <div className="flex items-center gap-1 font-semibold text-[#242A30]">
                      <Star
                        size={16}
                        className="fill-yellow-400 text-yellow-400"
                      />
                      {Number(movie.rating).toFixed(1)}
                    </div>
                  )}
                  {hasRating && releaseYear && (
                    <span aria-hidden="true">·</span>
                  )}
                  {releaseYear && <span>{releaseYear}</span>}
                </div>

                {/* Release Year */}
                {releaseYear && (
                  <p className="mt-1 text-xs text-[#64717C]">{releaseYear}</p>
                )}

                {/* Genres */}
                <div className="mt-auto flex flex-wrap gap-1 pt-2">
                  {genres.slice(0, 2).map((genre) => (
                    <span
                      key={genre}
                      className="rounded bg-[#E0EDF7] px-2 py-1 text-xs text-[#00619D]"
                    >
                      {genre}
                    </span>
                  ))}
                </div>

                {/* <p className="text-sm font-medium mt-3">
                Similarity: {(movie.similarity_score * 100).toFixed(1)}%
              </p> */}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default RecommendedMovies;
