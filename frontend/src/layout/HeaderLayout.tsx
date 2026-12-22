import { useEffect, useState, type FormEvent } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";

import {
  Menu,
  X,
  Search,
  Heart,
  Bookmark,
  Star,
  Sparkles,
  House,
  MapIcon,
} from "lucide-react";

import { cn } from "cn";
import { useAuth } from "@/context/AuthContext";
import OwlLogo from "@/components/common/OwlLogo";
import UserMenu from "@/components/custom/UserMenu";

const HeaderLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, isLoading } = useAuth();

  // Close mobile menu whenever the route changes.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Handle movie search.
  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);
    setSearchQuery("");
    setIsMenuOpen(false);
  };

  // Shared navigation styling.
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium lg:px-2 xl:px-3",
      "transition-colors duration-200",
      isActive
        ? "bg-white/15 text-white"
        : "text-primary-foreground/75 hover:bg-white/10 hover:text-white",
    );

  return (
    <header className="sticky top-0 z-50 w-full bg-primary text-primary-foreground shadow-md">
      {/* Main Header */}
      <nav
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-1 text-xl font-bold tracking-tight transition-opacity hover:opacity-80 sm:text-2xl"
          aria-label="WatchNext home"
        >
          <OwlLogo variant="onPrimary" className="h-11 w-11" />
          WatchNext<span className="text-blue-300">.</span>
        </Link>

        {/* Desktop Navigation: text only at lg, icons added at xl */}
        <div className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            <House size={17} className="hidden xl:block" />
            Home
          </NavLink>

          <NavLink to="/explore" className={navLinkClass}>
            <MapIcon size={17} className="hidden xl:block" />
            Explore
          </NavLink>

          <NavLink to="/popular" className={navLinkClass}>
            <Star size={17} className="hidden xl:block" />
            Popular
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/for-you" className={navLinkClass}>
                <Sparkles size={17} className="hidden xl:block" />
                For You
              </NavLink>

              <NavLink to="/favorites" className={navLinkClass}>
                <Heart size={17} className="hidden xl:block" />
                Favorites
              </NavLink>

              <NavLink to="/watchlist" className={navLinkClass}>
                <Bookmark size={17} className="hidden xl:block" />
                Watchlist
              </NavLink>
            </>
          )}
        </div>

        {/* Desktop Search */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden w-40 items-center rounded-lg border border-white/20 bg-white/10 transition-colors focus-within:border-white/50 focus-within:bg-white/15 lg:flex xl:w-56"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search movies..."
            aria-label="Search movies"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/60"
          />

          <button
            type="submit"
            aria-label="Search movies"
            className="rounded-r-lg p-2 text-white/80 transition-colors hover:text-white"
          >
            <Search size={18} />
          </button>
        </form>

        {/* Desktop Authentication */}
        {!isLoading && !isAuthenticated && (
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <Link
              to="/login"
              className="rounded-lg border border-white/30 px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
            >
              Sign Up
            </Link>
          </div>
        )}

        {isLoading && (
          <div
            aria-hidden="true"
            className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-white/20"
          />
        )}
        {!isLoading && isAuthenticated && <UserMenu />}

        {/* Mobile / Tablet Menu Toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((previous) => !previous)}
          className="rounded-lg p-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile / Tablet Navigation */}
      {isMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-white/15 px-4 py-4 sm:px-6 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {/* Mobile Search */}
            <form
              onSubmit={handleSearch}
              role="search"
              className="mb-2 flex items-center rounded-lg border border-white/20 bg-white"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies..."
                aria-label="Search movies"
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-500"
              />

              <button
                type="submit"
                aria-label="Search movies"
                className="px-3 text-primary transition-opacity hover:opacity-70"
              >
                <Search size={19} />
              </button>
            </form>

            {/* Main Navigation */}
            <NavLink to="/" end className={navLinkClass}>
              <House size={18} />
              Home
            </NavLink>

            <NavLink to="/explore" className={navLinkClass}>
              <MapIcon size={18} />
              Explore
            </NavLink>

            <NavLink to="/popular" className={navLinkClass}>
              <Star size={18} />
              Popular Movies
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink to="/for-you" className={navLinkClass}>
                  <Sparkles size={18} />
                  For You
                </NavLink>

                <NavLink to="/favorites" className={navLinkClass}>
                  <Heart size={18} />
                  Favorites
                </NavLink>

                <NavLink to="/watchlist" className={navLinkClass}>
                  <Bookmark size={18} />
                  Watchlist
                </NavLink>
              </>
            )}

            {/* Account Section */}
            {!isLoading && !isAuthenticated && (
              <div className="mt-3 flex flex-col gap-2 border-t border-white/15 pt-3">
                <Link
                  to="/login"
                  className="rounded-lg border border-white/30 px-3 py-2.5 text-center text-sm font-medium transition-colors hover:bg-white/10"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-white px-3 py-2.5 text-center text-sm font-semibold text-primary transition-colors hover:bg-white/90"
                >
                  Create an account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default HeaderLayout;
