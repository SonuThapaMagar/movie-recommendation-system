import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";
import { FavoritesProvider } from "./context/FavoritesContext.tsx";
import { WatchlistProvider } from "./context/WatchlistContext.tsx";
import { Toaster } from "./components/ui/toast.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <FavoritesProvider>
        <WatchlistProvider>
          <App />
          <Toaster />
        </WatchlistProvider>
      </FavoritesProvider>
    </AuthProvider>
  </StrictMode>,
);
