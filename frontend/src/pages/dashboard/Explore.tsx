import { useEffect, useState } from "react";

import MovieCard from "@/components/custom/MovieCard";
import MovieCardSkeleton from "@/components/custom/MovieCardSkeleton";
import MoviePagination from "@/components/custom/MoviePagination";

import { genres, MOVIES_PER_PAGE } from "@/constant/genres.constant";
import { movieServices } from "@/services/movieService";

import type { Movie, MovieFilters } from "@/types/movie";

const Explore = () => {
  // Movie data
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalMovies, setTotalMovies] = useState(0);

  // Loading and error
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and genre
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");

  // Advanced filters
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [minRating, setMinRating] = useState("");
  const [maxRating, setMaxRating] = useState("");

  // Sorting
  const [sortBy, setSortBy] = useState<MovieFilters["sortBy"]>("rating");

  const [sortOrder, setSortOrder] = useState<MovieFilters["sortOrder"]>("desc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Mobile filter panel
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const totalPages = Math.ceil(totalMovies / MOVIES_PER_PAGE);

  // Fetch movies
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const skip = (currentPage - 1) * MOVIES_PER_PAGE;

        const filters: MovieFilters = {
          yearFrom: yearFrom ? Number(yearFrom) : undefined,
          yearTo: yearTo ? Number(yearTo) : undefined,
          minRating: minRating ? Number(minRating) : undefined,
          maxRating: maxRating ? Number(maxRating) : undefined,
          sortBy,
          sortOrder,
        };

        const response = await movieServices.getMovies(
          MOVIES_PER_PAGE,
          skip,
          searchQuery,
          selectedGenre,
          filters,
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
  }, [
    currentPage,
    searchQuery,
    selectedGenre,
    yearFrom,
    yearTo,
    minRating,
    maxRating,
    sortBy,
    sortOrder,
  ]);

  // Reset pagination when filters change
  const resetPage = () => {
    setCurrentPage(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedGenre("All");
    setYearFrom("");
    setYearTo("");
    setMinRating("");
    setMaxRating("");
    setSortBy("rating");
    setSortOrder("desc");
    setCurrentPage(1);
  };

  // Pagination
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Filter sidebar content
  const filterContent = (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#242A30]">
          Search Movies
        </label>

        <input
          type="search"
          placeholder="Search by title..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            resetPage();
          }}
          className="w-full rounded-lg border border-[#D5D9DE] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
      </div>

      {/* Genre */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#242A30]">
          Genre
        </label>

        <select
          value={selectedGenre}
          onChange={(e) => {
            setSelectedGenre(e.target.value);
            resetPage();
          }}
          className="w-full rounded-lg border border-[#D5D9DE] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre === "All" ? "All Genres" : genre}
            </option>
          ))}
        </select>
      </div>

      {/* Release year */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#242A30]">
          Release Year
        </label>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="1800"
            max="2100"
            placeholder="From"
            value={yearFrom}
            onChange={(e) => {
              setYearFrom(e.target.value);
              resetPage();
            }}
            className="min-w-0 w-full rounded-lg border border-[#D5D9DE] px-3 py-2.5 text-sm outline-none focus:border-primary"
          />

          <input
            type="number"
            min="1800"
            max="2100"
            placeholder="To"
            value={yearTo}
            onChange={(e) => {
              setYearTo(e.target.value);
              resetPage();
            }}
            className="min-w-0 w-full rounded-lg border border-[#D5D9DE] px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Minimum rating */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#242A30]">
          Minimum Rating
        </label>

        <select
          value={minRating}
          onChange={(e) => {
            setMinRating(e.target.value);
            resetPage();
          }}
          className="w-full rounded-lg border border-[#D5D9DE] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="">Any Rating</option>
          <option value="5">5.0+</option>
          <option value="6">6.0+</option>
          <option value="7">7.0+</option>
          <option value="7.5">7.5+</option>
          <option value="8">8.0+</option>
          <option value="8.5">8.5+</option>
          <option value="9">9.0+</option>
        </select>
      </div>

      {/* Maximum rating */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#242A30]">
          Maximum Rating
        </label>

        <select
          value={maxRating}
          onChange={(e) => {
            setMaxRating(e.target.value);
            resetPage();
          }}
          className="w-full rounded-lg border border-[#D5D9DE] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="">Any Rating</option>
          <option value="6">6.0</option>
          <option value="7">7.0</option>
          <option value="7.5">7.5</option>
          <option value="8">8.0</option>
          <option value="8.5">8.5</option>
          <option value="9">9.0</option>
          <option value="10">10.0</option>
        </select>
      </div>

      {/* Sort by */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#242A30]">
          Sort By
        </label>

        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as MovieFilters["sortBy"]);
            resetPage();
          }}
          className="w-full rounded-lg border border-[#D5D9DE] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="rating">Rating</option>
          <option value="release_date">Release Date</option>
          <option value="title">Title</option>
          <option value="movie_id">Movie ID</option>
        </select>
      </div>

      {/* Sort order */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#242A30]">
          Sort Order
        </label>

        <select
          value={sortOrder}
          onChange={(e) => {
            setSortOrder(e.target.value as MovieFilters["sortOrder"]);
            resetPage();
          }}
          className="w-full rounded-lg border border-[#D5D9DE] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      {/* Clear filters */}
      <button
        type="button"
        onClick={clearFilters}
        className="w-full rounded-lg border border-[#D5D9DE] px-4 py-2.5 text-sm font-semibold text-[#242A30] transition hover:bg-gray-100"
      >
        Clear All Filters
      </button>
    </div>
  );

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page heading */}
      <section className="mb-8">
        <h1 className="text-2xl font-bold text-[#242A30] sm:text-3xl">
          Explore Movies
        </h1>

        <p className="mt-2 text-sm text-[#64717C]">
          Discover movies based on your preferences.
        </p>
      </section>

      {/* Mobile filter toggle */}
      <div className="mb-5 lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="flex w-full items-center justify-between rounded-lg border border-[#D5D9DE] bg-white px-4 py-3 font-semibold text-[#242A30]"
          aria-expanded={showMobileFilters}
        >
          <span>Filters & Search</span>
          <span>{showMobileFilters ? "−" : "+"}</span>
        </button>

        {showMobileFilters && (
          <div className="mt-3 rounded-xl border border-[#E2E5E9] bg-white p-4 shadow-sm">
            {filterContent}
          </div>
        )}
      </div>

      {/* Main two-column layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-[#E2E5E9] bg-white p-5 shadow-sm">
            <h2 className="mb-6 text-lg font-bold text-[#242A30]">Filters</h2>

            {filterContent}
          </div>
        </aside>

        {/* Movie results section */}
        <section className="min-w-0">
          {/* Results heading */}
          {/* <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#242A30]">
                Movie Results
              </h2>

              <p className="mt-1 text-sm text-[#64717C]">
                {isLoading
                  ? "Finding movies..."
                  : `${totalMovies} movies found`}
              </p>
            </div>
          </div> */}

          {/* Loading */}
          {isLoading && (
            <div
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4"
              aria-busy="true"
              aria-label="Loading movies"
            >
              {Array.from({ length: MOVIES_PER_PAGE }).map((_, i) => (
                <MovieCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Results */}
          {!isLoading && !error && (
            <>
              {movies.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                    {movies.map((movie) => (
                      <MovieCard key={movie.movieId} movie={movie} />
                    ))}
                  </div>

                  {/* Pagination information */}
                  <p className="mb-4 mt-8 text-center text-sm text-[#64717C]">
                    Showing {(currentPage - 1) * MOVIES_PER_PAGE + 1}–
                    {Math.min(currentPage * MOVIES_PER_PAGE, totalMovies)} of{" "}
                    {totalMovies} movies
                  </p>

                  <MoviePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              ) : (
                <div className="rounded-lg border border-[#E2E5E9] bg-white px-4 py-16 text-center">
                  <h3 className="font-semibold text-[#242A30]">
                    No movies found
                  </h3>

                  <p className="mt-2 text-sm text-[#64717C]">
                    Try changing your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-primary hover:underline"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default Explore;
