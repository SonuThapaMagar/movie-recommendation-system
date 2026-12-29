import { Trash } from "lucide-react";
import { Link } from "react-router-dom";

interface SavedMovie {
  movie_id: number;
  title: string;
  poster_url?: string | null;
  genres: string;
}

interface SavedMovieCardProps {
  movie: SavedMovie;
  removeLabel: string;
  onRemove: () => void;
}

export default function SavedMovieCard({
  movie,
  removeLabel,
  onRemove,
}: SavedMovieCardProps) {
  const genres = movie.genres
    .split("|")
    .filter((genre) => genre && genre !== "(no genres listed)")
    .slice(0, 2);

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
      <Link to={`/movies/${movie.movie_id}`}>
        {movie.poster_url ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            loading="lazy"
            className="aspect-square w-full object-cover object-top"
          />
        ) : (
          <div className="flex aspect-square items-center justify-center bg-muted text-sm text-muted-foreground">
            No poster available
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <Link
          to={`/movies/${movie.movie_id}`}
          title={movie.title}
          className="line-clamp-2 min-h-12 text-base font-semibold leading-6 hover:underline"
        >
          {movie.title}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 gap-1 overflow-hidden">
            {genres.map((genre) => (
              <span
                key={genre}
                className="shrink-0 whitespace-nowrap rounded bg-[#E0EDF7] px-2 py-1 text-xs text-[#00619D]"
              >
                {genre}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={onRemove}
            aria-label={removeLabel}
            title={removeLabel}
            className="flex shrink-0 cursor-pointer items-center justify-center rounded-full p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
