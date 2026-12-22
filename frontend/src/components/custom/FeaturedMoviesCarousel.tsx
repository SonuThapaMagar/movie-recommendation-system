import { Link } from "react-router-dom";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { Movie } from "@/types/movie";
import { Star } from "lucide-react";
import { Badge } from "../ui/badge";
import React from "react";
import Autoplay from "embla-carousel-autoplay";
import FeaturedMovieSkeleton from "../common/FeaturedMovieSkeleton";

interface FeaturedMoviesCarouselProps {
  movies: Movie[];
  isLoading: boolean;
}

const FeaturedMoviesCarousel = ({
  movies,
  isLoading,
}: FeaturedMoviesCarouselProps) => {
  const autoplay = React.useRef(
    Autoplay({
      delay: 4000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    }),
  );

  if (isLoading) return <FeaturedMovieSkeleton />;
  if (movies.length === 0) return null;

  return (
    <Carousel
      plugins={[autoplay.current]}
      opts={{ align: "start", loop: true }}
      className="w-full overflow-hidden rounded-2xl"
    >
      <CarouselContent className="ml-0">
        {movies.map((movie) => (
          <CarouselItem key={movie.movieId} className="pl-0">
            <div className="relative grid h-full min-h-[240px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 overflow-hidden bg-[#111827] px-8 sm:px-11 py-5 text-white sm:gap-6 sm:px-14 md:min-h-[460px] md:grid-cols-2 md:gap-8 md:px-16 lg:min-h-[480px] lg:px-20">
              {movie.poster_url && (
                <img
                  src={movie.poster_url}
                  alt=""
                  className="absolute inset-0 h-full w-full scale-110 object-cover blur-md"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-black/50 to-black/80" />

              {/* Info: left */}
              <div className="relative z-10 flex min-w-0 flex-col items-start">
                <span className="mb-2 rounded-full bg-primary px-2 py-1 text-white font-semibold uppercase tracking-wider text-blue-300 sm:px-3 sm:text-xs">
                  Featured<span className="hidden sm:inline"> Movie</span>
                </span>

                <h2 className="line-clamp-3 text-base text-left font-bold leading-tight sm:text-2xl md:text-3xl lg:text-4xl">
                  {movie.title}
                </h2>

                {movie.rating != null && (
                  <span className="flex items-center gap-2 mt-2 text-xs font-semibold text-yellow-400 sm:text-sm md:mt-4">
                    <Star className="size-3 fill-current sm:size-3.5" />{" "}
                    {movie.rating.toFixed(1)}/10
                  </span>
                )}

                <div className="mt-2 flex flex-wrap gap-1 sm:gap-2 md:mt-3">
                  {movie.genres.split("|").map((genre) => (
                    <Badge
                      key={genre}
                      variant="secondary"
                      className="text-[10px] sm:text-xs"
                    >
                      {genre}
                    </Badge>
                  ))}
                </div>

                <p className="mt-5 hidden text-sm leading-7 text-gray-300 md:line-clamp-4 text-justify">
                  {movie.overview ||
                    "Discover this movie and find out why it might become your next favorite."}
                </p>

                <Link
                  to={`/movies/${movie.movieId}`}
                  className="mt-3 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-primary hover:bg-blue-100 sm:px-5 sm:text-sm md:mt-6 md:px-6 md:py-3"
                >
                  View Details
                </Link>
              </div>

              {/* Poster: right */}
              <div className="relative z-10 flex justify-center">
                {movie.poster_url ? (
                  <img
                    src={movie.poster_url}
                    alt={`${movie.title} poster`}
                    className="aspect-[2/3] w-24 rounded-xl object-cover shadow-2xl sm:w-44 md:w-64 lg:w-[300px]"
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-24 items-center justify-center rounded-xl bg-white/10 text-center text-xs sm:w-44 md:w-64 lg:w-[300px]">
                    Poster unavailable
                  </div>
                )}
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      {movies.length > 1 && (
        <>
          <CarouselPrevious className="left-1 sm:left-3 cursor-pointer border-white/30 bg-white/90 text-primary hover:bg-white" />
          <CarouselNext className="right-1 sm:right-3 cursor-pointer border-white/30 bg-white/90 text-primary hover:bg-white" />
        </>
      )}
    </Carousel>
  );
};

export default FeaturedMoviesCarousel;
