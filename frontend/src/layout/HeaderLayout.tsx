import { useEffect, useState, type FormEvent } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Search, Heart, Bookmark, LogOut } from "lucide-react";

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
      "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-white/15 text-white"
        : "text-primary-foreground/80 hover:bg-white/10 hover:text-white",
    );

  return (
    <header className="sticky top-0 z-50 w-full bg-primary text-primary-foreground shadow-md">
      {/* Main navigation */}
      <nav
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-1 shrink-0 text-2xl font-bold tracking-tight transition-opacity hover:opacity-80"
        >
          <OwlLogo variant="onPrimary" className="h-12 w-12" />
          WatchNext<span className="text-blue-300">.</span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          {/* <NavLink to="/movies" className={navLinkClass}>
            Explore
          </NavLink> */}

          {isAuthenticated && (
            <>
              <NavLink to="/for-you" className={navLinkClass}>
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

        {/* Desktop search and authentication */}
        <div className="hidden items-center gap-4 lg:flex">
          {/* Search */}
          {/* <form
            onSubmit={handleSearch}
            role="search"
            className="flex w-52 items-center rounded-lg border border-white/20 bg-white/10 transition-colors focus-within:border-white/50 lg:w-64"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies..."
              aria-label="Search movies"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-white/60"
            />

            <button
              type="submit"
              aria-label="Submit movie search"
              className="rounded-r-lg p-2 text-white/80 transition-colors hover:text-white"
            >
              <Search size={18} />
            </button>
          </form> */}

          {/* Authentication */}
          {isLoading ? (
            <span className="text-sm text-white/70">Loading...</span>
          ) : isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="max-w-32 truncate text-sm font-medium">
                {user?.username}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm font-medium transition-colors hover:bg-white hover:text-primary cursor-pointer"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm border border-bg font-medium transition-colors hover:bg-white/10"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((previous) => !previous)}
          className="rounded-lg p-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden "
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {isMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-white/15 px-4 py-4 lg:hidden sm:px-6"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {/* Mobile search */}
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
                aria-label="Submit movie search"
                className="px-3 text-primary hover:opacity-70"
              >
                <Search size={19} />
              </button>
            </form>

            {/* Navigation links */}
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            {/* <NavLink to="/movies" className={navLinkClass}>
              Explore
            </NavLink> */}

            {isAuthenticated && (
              <>
                <NavLink to="/for-you" className={navLinkClass}>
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

            {/* Mobile authentication */}
            <div className="mt-2 border-t border-white/15 pt-3">
              {isLoading ? (
                <p className="px-3 py-2 text-sm text-white/70">
                  Checking authentication...
                </p>
              ) : isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <p className="px-3 py-2 text-sm font-medium text-white/80">
                    Signed in as {user?.username}
                  </p>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-white/10 cursor-pointer"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/login"
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-white/10"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="rounded-md bg-white px-3 py-2 text-center text-sm font-semibold text-primary hover:bg-white/90"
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
