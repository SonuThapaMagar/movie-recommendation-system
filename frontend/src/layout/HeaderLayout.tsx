import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Search, HeartIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { useAuth } from "@/context/AuthContext";

const HeaderLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const { user, isAuthenticated, isLoading, logout } = useAuth();
  //Handle movie search submission
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const query = searchQuery.trim();
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/login");
  };
  return (
    <>
      <header className="w-full bg-primary text-primary-foreground shadow-sm">
        {/* Main navbar */}
        <nav className="mx-auto flex min-h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Website logo */}
          <Link to="/" className="shrink-0 text-xl font-bold">
            WatchNext
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-6 md:flex">
            <Link to="/" className="transition-colors hover:text-white/70">
              Home
            </Link>

            <Link
              to="/movies"
              className="transition-colors hover:text-white/70"
            >
              Explore
            </Link>

            <form
              onSubmit={handleSearch}
              className="hidden max-w-xs flex-1 items-center rounded-md bg-white md:flex"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies..."
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[#242A30] outline-none placeholder:text-[#64717C]"
              />
              <button
                type="submit"
                aria-label="Search movies"
                className="px-3 text-[#2180CB] hover:text-[#1B92E4]"
              >
                <Search size={19} />
              </button>
            </form>

            {/* Desktop login link */}
            {isLoading ? (
              <span className="text-sm">Checking...</span>
            ) : isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link to="/favorites">
                  <HeartIcon />
                </Link>

                <span className="text-sm font-medium">
                  Welcome, {user?.username}
                </span>

                <button
                  onClick={handleLogout}
                  className="rounded-md border border-white/60 px-4 py-2 text-sm font-medium transition-colors hover:bg-white hover:text-primary"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="rounded-md border border-white/60 px-4 py-2 text-sm font-medium transition-colors hover:bg-white hover:text-primary"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-md bg-white px-4 py-2 text-sm font-medium text-primary hover:bg-white/90"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="relative rounded-md p-2 transition-colors hover:bg-white/10 md:hidden cursor-pointer"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={
              isMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={isMenuOpen}
          >
            <div className="relative h-6 w-6">
              <Menu
                className={cn(
                  "absolute inset-0 h-6 w-6 transition-all duration-700 ease-in-out",
                  isMenuOpen
                    ? "rotate-90 scale-0 opacity-0"
                    : "rotate-0 scale-100 opacity-100",
                )}
              />
              <X
                className={cn(
                  "absolute inset-0 h-6 w-6 transition-all duration-700 ease-in-out",
                  isMenuOpen
                    ? "rotate-0 scale-100 opacity-100"
                    : "-rotate-90 scale-0 opacity-0",
                )}
              />
            </div>
          </button>
        </nav>

        {/* Mobile navigation dropdown */}
        {isMenuOpen && (
          <div className="border-t border-white/20 px-4 py-3 md:hidden">
            <div className="flex flex-col gap-3">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-md px-3 py-2 hover:bg-white/10"
              >
                Home
              </Link>

              <Link
                to="/movies"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-md px-3 py-2 hover:bg-white/10"
              >
                Explore
              </Link>

              <form
                onSubmit={handleSearch}
                className="hidden max-w-xs flex-1 items-center rounded-md bg-white md:flex"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search movies..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[#242A30] outline-none placeholder:text-[#64717C]"
                />
                <button
                  type="submit"
                  aria-label="Search movies"
                  className="px-3 text-[#2180CB] hover:text-[#1B92E4]"
                >
                  <Search size={19} />
                </button>
              </form>

              {/* Mobile authentication links */}
              {isLoading ? (
                <span className="px-3 py-2 text-sm">
                  Checking authentication...
                </span>
              ) : isAuthenticated ? (
                <>
                  <Link to="/favorites">
                    <HeartIcon />
                  </Link>

                  <span className="px-3 py-2 text-sm font-medium">
                    Welcome, {user?.username}
                  </span>

                  <button
                    onClick={handleLogout}
                    className="rounded-md px-3 py-2 text-left hover:bg-white/10"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-md px-3 py-2 hover:bg-white/10"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-md px-3 py-2 hover:bg-white/10"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default HeaderLayout;
