import MainLayout from "@/layout/MainLayout";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Home from "@/pages/dashboard/Home";
import MovieDetails from "@/pages/dashboard/MovieDetails";
import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Favorites from "@/pages/dashboard/Favorites";
import Watchlist from "@/pages/dashboard/Watchlist";
import ForYou from "@/pages/dashboard/ForYou";
import Popular from "@/pages/dashboard/Popular";
import Explore from "@/pages/dashboard/Explore";
import ProfilePage from "@/pages/user/ProfilePage";

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      // Public routes
      { path: "/", element: <Home /> },
      { path: "/dashboard", element: <Home /> },
      { path: "/explore", element: <Explore /> },
      { path: "/popular", element: <Popular /> },
      {
        path: "/movies/:movieId",
        element: <MovieDetails />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },

      // Protected routes
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "/profile",
            element: <ProfilePage />,
          },
          {
            path: "/favorites",
            element: <Favorites />,
          },
          {
            path: "/watchlist",
            element: <Watchlist />,
          },
          {
            path: "/for-you",
            element: <ForYou />,
          },
        ],
      },
    ],
  },
]);
