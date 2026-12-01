import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { favoriteService } from "@/services/favoriteService";
import { useAuth } from "@/context/AuthContext";
import type { Favorite } from "@/types/favorite/favorite.types";

interface FavoritesContextType {
  favorites: Favorite[];
  favoriteIds: Set<number>;
  isFavoritesLoading: boolean;
  addFavorite: (movieId: number) => Promise<void>;
  removeFavorite: (movieId: number) => Promise<void>;
  isFavorite: (movieId: number) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(
  undefined,
);

interface FavoritesProviderProps {
  children: ReactNode;
}

export const FavoritesProvider = ({ children }: FavoritesProviderProps) => {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isFavoritesLoading, setIsFavoritesLoading] = useState(true);

  // Derive favorite movie IDs from the favorite records
  const favoriteIds = useMemo(
    () => new Set(favorites.map((favorite) => favorite.movie.movie_id)),
    [favorites],
  );

  // Fetch favorites when authentication is ready
  useEffect(() => {
    const fetchFavorites = async () => {
      if (isAuthLoading) return;

      if (!isAuthenticated) {
        setFavorites([]);
        setIsFavoritesLoading(false);
        return;
      }

      try {
        setIsFavoritesLoading(true);

        const response = await favoriteService.getFavorites();

        setFavorites(response.data.data);
      } catch (error) {
        console.error("Failed to load favorites:", error);
        setFavorites([]);
      } finally {
        setIsFavoritesLoading(false);
      }
    };

    fetchFavorites();
  }, [isAuthenticated, isAuthLoading]);

  // Add a movie to favorites
  const addFavorite = async (movieId: number) => {
    const response = await favoriteService.addFavorite(movieId);
    const newFavorite = response.data.data;

    setFavorites((previousFavorites) => {
      const alreadyExists = previousFavorites.some(
        (favorite) => favorite.movie.movie_id === movieId,
      );

      if (alreadyExists) return previousFavorites;

      return [...previousFavorites, newFavorite];
    });
  };

  // Remove a movie from favorites
  const removeFavorite = async (movieId: number) => {
    await favoriteService.removeFavorite(movieId);

    setFavorites((previousFavorites) =>
      previousFavorites.filter(
        (favorite) => favorite.movie.movie_id !== movieId,
      ),
    );
  };

  // Check whether a movie is favorited
  const isFavorite = (movieId: number) => favoriteIds.has(movieId);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        favoriteIds,
        isFavoritesLoading,
        addFavorite,
        removeFavorite,
        isFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error("useFavorites must be used within FavoritesProvider");
  }

  return context;
};
