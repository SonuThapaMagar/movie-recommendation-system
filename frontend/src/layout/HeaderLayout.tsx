import { useEffect, useState, type FormEvent } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";

import {
  Menu,
  X,
  Search,
  Heart,
  Bookmark,
  LogOut,
  Star,
  Sparkles,
  House,
  LocateIcon,
  MapIcon,
} from "lucide-react";

import { cn } from "cn";
import { useAuth } from "@/context/AuthContext";
import OwlLogo from "@/components/custom/OwlLogo";

const HeaderLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated, isLoading, logout } = useAuth();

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

  // Handle logout.
  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/login");
  };

  // Shared navigation styling.
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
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

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 xl:flex">
          <NavLink to="/" end className={navLinkClass}>
            <House size={17} />
            Home
          </NavLink>

          <NavLink to="/explore" className={navLinkClass}>
            <MapIcon size={17} />
            Explore
          </NavLink>

          <NavLink to="/popular" className={navLinkClass}>
            <Star size={17} />
            Popular
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/for-you" className={navLinkClass}>
                <Sparkles size={17} />
                For You
              </NavLink>

              <NavLink to="/favorites" className={navLinkClass}>
                <Heart size={17} />
                Favorites
              </NavLink>

              <NavLink to="/watchlist" className={navLinkClass}>
                <Bookmark size={17} />
                Watchlist
              </NavLink>
            </>
          )}
        </div>

        {/* Desktop Search */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden w-48 items-center rounded-lg border border-white/20 bg-white/10 transition-colors focus-within:border-white/50 focus-within:bg-white/15 md:flex lg:w-56"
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
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          {isLoading ? (
            <span className="text-sm text-white/70">Loading...</span>
          ) : isAuthenticated ? (
            <>
              <span className="max-w-28 truncate text-sm font-medium text-white/90">
                {user?.username}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm font-medium transition-colors hover:bg-white hover:text-primary"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>

        {/* Mobile / Tablet Menu Toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((previous) => !previous)}
          className="rounded-lg p-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white xl:hidden"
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
          className="border-t border-white/15 px-4 py-4 xl:hidden sm:px-6"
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
            <div className="mt-3 border-t border-white/15 pt-3">
              {isLoading ? (
                <p className="px-3 py-2 text-sm text-white/70">
                  Checking account...
                </p>
              ) : isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <div className="px-3 py-2">
                    <p className="text-xs text-white/60">Signed in as</p>
                    <p className="truncate text-sm font-semibold text-white">
                      {user?.username}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-white/10"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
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
        </div>
      )}
    </header>
  );
};

export default HeaderLayout;
