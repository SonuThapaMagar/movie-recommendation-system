import { useEffect, useState } from "react";
import { isAxiosError } from "axios";

import MovieCard from "@/components/custom/MovieCard";
import MovieCardSkeleton from "@/components/common/MovieCardSkeleton";
import MoviePagination from "@/components/common/MoviePagination";

import { genres, MOVIES_PER_PAGE } from "@/constant/genres.constant";
import { movieServices } from "@/services/movieService";

import type { Movie, MovieFilters } from "@/types/movie";
import { useDebounce } from "@/hooks/useDebounce";
import { Search } from "lucide-react";

const MIN_YEAR = 1800;
const MAX_YEAR = 2100;

const MIN_RATING_OPTIONS = ["5", "6", "7", "7.5", "8", "8.5", "9"];
const MAX_RATING_OPTIONS = ["6", "7", "7.5", "8", "8.5", "9", "10"];

// Returns a message if the year range is invalid, otherwise null
const getYearError = (from: string, to: string) => {
  const isOutOfRange = (value: string) => {
    if (!value) return false; // empty means "no filter"
    const year = Number(value);
    return !Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR;
  };

  if (isOutOfRange(from) || isOutOfRange(to)) {
    return `Enter a year between ${MIN_YEAR} and ${MAX_YEAR}.`;
  }

  if (from && to && Number(from) > Number(to)) {
    return `"From" year cannot be later than "To" year.`;
  }

  return null;
};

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

  const debouncedSearch = useDebounce(searchQuery);
  const debouncedYearFrom = useDebounce(yearFrom);
  const debouncedYearTo = useDebounce(yearTo);

  // Derived from state, so it needs no useState of its own
  const yearError = getYearError(debouncedYearFrom, debouncedYearTo);

  // Fetch movies
  useEffect(() => {
    // Don't send a request we already know the API will reject
    if (yearError) return;

    let cancelled = false; // set to true when this request becomes outdated

    const fetchMovies = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const skip = (currentPage - 1) * MOVIES_PER_PAGE;

        const filters: MovieFilters = {
          yearFrom: debouncedYearFrom ? Number(debouncedYearFrom) : undefined,
          yearTo: debouncedYearTo ? Number(debouncedYearTo) : undefined,
          minRating: minRating ? Number(minRating) : undefined,
          maxRating: maxRating ? Number(maxRating) : undefined,
          sortBy,
          sortOrder,
        };

        const response = await movieServices.getMovies(
          MOVIES_PER_PAGE,
          skip,
          debouncedSearch.trim(),
          selectedGenre,
          filters,
        );
        if (cancelled) return; // a newer request replaced this one
        setMovies(response.data.movies);
        setTotalMovies(response.data.count);
      } catch (err) {
        if (cancelled) return;

        // Prefer the backend's message over Axios's generic one
        const apiMessage = isAxiosError<{ message?: string }>(err)
          ? err.response?.data?.message
          : undefined;

        setError(
          apiMessage ??
            (err instanceof Error ? err.message : "Something went wrong"),
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchMovies();

    return () => {
      cancelled = true; // runs before the next effect or on unmount
    };
  }, [
    currentPage,
    debouncedSearch,
    selectedGenre,
    debouncedYearFrom,
    debouncedYearTo,
    minRating,
    maxRating,
    sortBy,
    sortOrder,
    yearError,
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
            min={MIN_YEAR}
            max={MAX_YEAR}
            placeholder="From"
            aria-label="Release year from"
            aria-invalid={Boolean(yearError)}
            value={yearFrom}
            onChange={(e) => {
              setYearFrom(e.target.value);
              resetPage();
            }}
            className="min-w-0 w-full rounded-lg border border-[#D5D9DE] px-3 py-2.5 text-sm outline-none focus:border-primary aria-[invalid=true]:border-red-500"
          />

          <input
            type="number"
            min={MIN_YEAR}
            max={MAX_YEAR}
            placeholder="To"
            aria-label="Release year to"
            aria-invalid={Boolean(yearError)}
            value={yearTo}
            onChange={(e) => {
              setYearTo(e.target.value);
              resetPage();
            }}
            className="min-w-0 w-full rounded-lg border border-[#D5D9DE] px-3 py-2.5 text-sm outline-none focus:border-primary aria-[invalid=true]:border-red-500"
          />
        </div>

        {yearError && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {yearError}
          </p>
        )}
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
          {MIN_RATING_OPTIONS.map((rating) => (
            <option
              key={rating}
              value={rating}
              disabled={maxRating !== "" && Number(rating) > Number(maxRating)}
            >
              {Number(rating).toFixed(1)}+
            </option>
          ))}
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
          {MAX_RATING_OPTIONS.map((rating) => (
            <option
              key={rating}
              value={rating}
              disabled={minRating !== "" && Number(rating) < Number(minRating)}
            >
              {Number(rating).toFixed(1)}
            </option>
          ))}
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
        className="w-full rounded-lg border border-[#D5D9DE] px-4 py-2.5 text-sm font-semibold text-[#242A30] transition hover:bg-gray-100 cursor-pointer"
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
          {/* Invalid filters: explain instead of showing outdated results */}
          {yearError && (
            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              Check the release year filter. {yearError}
            </div>
          )}

          {/* Loading */}
          {!yearError && isLoading && (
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
          {!yearError && error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Results */}
          {!yearError && !isLoading && !error && (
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
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E0EDF7]">
                    <Search
                      className="h-6 w-6 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-semibold text-[#242A30]">
                    No movies found
                  </h3>

                  <p className="mt-2 text-sm text-[#64717C]">
                    Try changing your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-primary hover:underline cursor-pointer"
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
