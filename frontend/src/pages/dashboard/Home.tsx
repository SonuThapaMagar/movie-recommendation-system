import FeaturedMoviesCarousel from "@/components/custom/FeaturedMoviesCarousel";
import MovieCard from "@/components/custom/MovieCard";
import MovieCardSkeleton from "@/components/common/MovieCardSkeleton";
import MoviePagination from "@/components/common/MoviePagination";
import { genres, MOVIES_PER_PAGE } from "@/constant/genres.constant";
import { movieServices } from "@/services/movieService";
import type { Movie } from "@/types/movie";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const Home = () => {
  // Store movies received from the api
  const [movies, setMovies] = useState<Movie[]>([]);
  const [featuredMovies, setFeaturedMovies] = useState<Movie[]>([]);
  const [isFeaturedLoading, setIsFeaturedLoading] = useState(true);

  //Loading and error state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  //search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [searchParams] = useSearchParams();

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalMovies, setTotalMovies] = useState(0);

  const totalPages = Math.ceil(totalMovies / MOVIES_PER_PAGE);

  useEffect(() => {
    setSearchQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  // Fetch movies
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const skip = (currentPage - 1) * MOVIES_PER_PAGE;
        const response = await movieServices.getMovies(
          MOVIES_PER_PAGE,
          skip,
          searchQuery.trim(),
          selectedGenre,
        );
        setMovies(response.data.movies);
        setTotalMovies(response.data.count);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsLoading(false);
      }
    };
    fetchMovies();
  }, [currentPage, searchQuery, selectedGenre]);

  // Handle page changes
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

  // Reset pagination when search changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  // Reset pagination when genre changes
  const handleGenreChange = (value: string) => {
    setSelectedGenre(value);
    setCurrentPage(1);
  };

  useEffect(() => {
    const fetchFeaturedMovies = async () => {
      try {
        const response = await movieServices.getMovies(5, 0);
        setFeaturedMovies(response.data.movies);
      } catch (error) {
        console.error("Failed to fetch featured movies:", error);
      } finally {
        setIsFeaturedLoading(false);
      }
    };

    fetchFeaturedMovies();
  }, []);

  return (
    <>
      <div className="w-full">
        {/* Hero section */}
        <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-10 lg:px-8">
          <FeaturedMoviesCarousel
            movies={featuredMovies}
            isLoading={isFeaturedLoading}
          />
        </section>

        {/* Popular movies section */}
        <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#242A30] sm:text-2xl">
              Popular Movies
            </h2>

            <p className="mt-1 text-sm text-[#64717C]">
              Explore movies you might enjoy.
            </p>
          </div>

          {/* Search and genre filters */}
          <div className="mb-8 flex flex-col gap-3 sm:flex-row">
            {/* Search input */}
            <input
              type="search"
              placeholder="Search movies by title..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full rounded-md border border-[#D5D9DE] bg-white px-4 py-3 text-sm text-[#242A30] outline-none focus:border-primary sm:flex-1"
            />

            {/* Genre dropdown */}
            <select
              value={selectedGenre}
              onChange={(e) => handleGenreChange(e.target.value)}
              className="w-full rounded-md border border-[#D5D9DE] bg-white px-4 py-3 text-sm text-[#242A30] outline-none focus:border-primary sm:w-52 cursor-pointer"
            >
              {genres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre === "All" ? "All Genres" : genre}
                </option>
              ))}
            </select>
          </div>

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
          {error && <p className="text-sm text-red-600">{error}</p>}

          {/* Movie cards  */}
          {!isLoading && !error && (
            <>
              <h3 className="text-xl font-bold">
                Find <span className="text-primary">Movies</span> To Watch
              </h3>

              {movies.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 my-4">
                    {movies.map((movie) => (
                      <MovieCard key={movie.movieId} movie={movie} />
                    ))}
                  </div>

                  {/* Pagination information */}
                  <p className="mb-4 text-center text-sm text-[#64717C]">
                    Showing {(currentPage - 1) * MOVIES_PER_PAGE + 1}–
                    {Math.min(currentPage * MOVIES_PER_PAGE, totalMovies)} of{" "}
                    {totalMovies} movies
                  </p>

                  {/* Pagination controls */}
                  <MoviePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              ) : (
                <div className="rounded-lg bg-white px-4 py-12 text-center">
                  <p className="font-medium text-[#242A30]">No movies found</p>
                  <p className="mt-2 text-sm text-[#64717C]">
                    Try another movie title or genre.
                  </p>
                </div>
              )}
            </>
          )}

          {/* Empty state */}
          {!isLoading && !error && movies.length === 0 && (
            <p className="text-sm text-[#64717C]">No movies found.</p>
          )}
        </section>
      </div>
    </>
  );
};

export default Home;
