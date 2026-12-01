import type { WatchlistItem } from "@/types/watchlist/watchlist.types";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { watchlistService } from "@/services/watchlistService";

interface WatchlistContextType {
  watchlist: WatchlistItem[];
  watchlistIds: Set<number>;
  isWatchlistLoading: boolean;
  addToWatchlist: (movieId: number) => Promise<void>;
  removeFromWatchlist: (movieId: number) => Promise<void>;
  isInWatchlist: (movieId: number) => boolean;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(
  undefined,
);

interface WatchlistProviderProps {
  children: ReactNode;
}

export const WatchlistProvider = ({ children }: WatchlistProviderProps) => {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isWatchlistLoading, setIsWatchlistLoading] = useState(true);

  //movie id from watchlist record
  const watchlistIds = useMemo(
    () => new Set(watchlist.map((item) => item.movie.movie_id)),
    [watchlist],
  );
  // Fetch watchlist
  useEffect(() => {
    const fetchWatchlist = async () => {
      if (isAuthLoading) return;

      if (!isAuthenticated) {
        setWatchlist([]);
        setIsWatchlistLoading(false);
        return;
      }

      try {
        setIsWatchlistLoading(true);

        const response = await watchlistService.getWatchlist();

        setWatchlist(response.data.data);
      } catch (error) {
        console.error("Failed to load watchlist:", error);
        setWatchlist([]);
      } finally {
        setIsWatchlistLoading(false);
      }
    };

    fetchWatchlist();
  }, [isAuthenticated, isAuthLoading]);

  // Add movie to watchlist
  const addToWatchlist = async (movieId: number) => {
    const response = await watchlistService.addToWatchlist(movieId);
    const newItem = response.data.data;

    setWatchlist((previousWatchlist) => {
      const alreadyExists = previousWatchlist.some(
        (item) => item.movie.movie_id === movieId,
      );

      if (alreadyExists) return previousWatchlist;

      return [...previousWatchlist, newItem];
    });
  };

  // Remove movie from watchlist
  const removeFromWatchlist = async (movieId: number) => {
    await watchlistService.removeFromWatchlist(movieId);

    setWatchlist((previousWatchlist) =>
      previousWatchlist.filter((item) => item.movie.movie_id !== movieId),
    );
  };

  // Check whether a movie is in watchlist
  const isInWatchlist = (movieId: number) => watchlistIds.has(movieId);

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        watchlistIds,
        isWatchlistLoading,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};
// Custom hook
export const useWatchlist = () => {
  const context = useContext(WatchlistContext);

  if (!context) {
    throw new Error("useWatchlist must be used within WatchlistProvider");
  }

  return context;
};
