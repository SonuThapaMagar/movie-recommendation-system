import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import OwlLogo from "@/components/custom/OwlLogo";
import { useAuth } from "@/context/AuthContext";

const FooterLayout = () => {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-border bg-primary text-card-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <OwlLogo variant="onPrimary" className="h-10 w-10" />
              <span className="text-xl font-bold text-white">WatchNext.</span>
            </Link>

            <p className="max-w-xs text-sm leading-6 text-white">
              Discover movies you'll love. Find your next favorite movie with
              personalized recommendations.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Explore</h3>
            <ul className="space-y-3 text-sm text-white">
              <li>
                <Link
                  to="/"
                  className="relative inline-block after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-300 after:ease-in-out hover:after:w-full"
                >
                  Home
                </Link>
              </li>

              {isAuthenticated && (
                <>
                  <li>
                    <Link
                      to="/for-you"
                      className="relative inline-block after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-300 after:ease-in-out hover:after:w-full"
                    >
                      For You
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/favorites"
                      className="relative inline-block after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-300 after:ease-in-out hover:after:w-full"
                    >
                      Favorites
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/watchlist"
                      className="relative inline-block after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-300 after:ease-in-out hover:after:w-full"
                    >
                      Watchlist
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Account</h3>
            <ul className="space-y-3 text-sm text-white">
              {!isAuthenticated ? (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="relative inline-block after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-300 after:ease-in-out hover:after:w-full"
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="relative inline-block after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-300 after:ease-in-out hover:after:w-full"
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              ) : (
                <li>
                  <span className="text-white">You're part of WatchNext!</span>
                </li>
              )}
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="mb-4 font-semibold text-white">About WatchNext</h3>
            <p className="text-sm leading-6 text-white">
              A movie recommendation platform designed to make discovering
              movies easier through personalized suggestions.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-white">
            © {new Date().getFullYear()} WatchNext. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterLayout;
