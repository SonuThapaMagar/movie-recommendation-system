import { useEffect, useState } from "react";
import { movieServices } from "@/services/movieService";
import MovieCard from "@/components/custom/MovieCard";
import MoviePagination from "@/components/common/MoviePagination";
import type { Movie } from "@/types/movie";
import { MOVIES_PER_PAGE } from "@/constant/genres.constant";
import MovieCardSkeleton from "@/components/common/MovieCardSkeleton";

const Popular = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalMovies, setTotalMovies] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totalPages = Math.ceil(totalMovies / MOVIES_PER_PAGE);

  useEffect(() => {
    const fetchPopularMovies = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const skip = (currentPage - 1) * MOVIES_PER_PAGE;

        const response = await movieServices.getPopularMovies(
          MOVIES_PER_PAGE,
          skip,
        );

        setMovies(response.data.movies);
        setTotalMovies(response.data.count);
      } catch (err) {
        console.error("Failed to fetch popular movies:", err);
        setError("Unable to load popular movies. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPopularMovies();
  }, [currentPage]);

  return (
    <section className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-2 text-3xl font-bold">Popular Movies</h1>

      <p className="mb-8 text-muted-foreground">
        Discover movies loved and highly rated by our community.
      </p>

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

      {error && <p className="py-10 text-center text-destructive">{error}</p>}

      {!isLoading && !error && movies.length === 0 && (
        <p className="py-10 text-center">No popular movies found.</p>
      )}

      {!isLoading && !error && movies.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {movies.map((movie) => (
              <MovieCard key={movie.movieId} movie={movie} />
            ))}
          </div>

          <div className="mt-8">
            <MoviePagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}
    </section>
  );
};

export default Popular;
