import { Skeleton } from "../ui/skeleton";

const FeaturedMovieSkeleton = () => (
  <div
    className="grid min-h-[240px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-[#D5D9DE] bg-white px-11 py-5 shadow-sm sm:gap-6 sm:px-14 md:min-h-[460px] md:grid-cols-2 md:gap-8 md:px-16 lg:min-h-[480px] lg:px-20"
    aria-busy="true"
    aria-label="Loading featured movies"
  >
    {/* Info: left */}
    <div className="space-y-2 md:space-y-4">
      <Skeleton className="h-5 w-20 rounded-full sm:w-32" /> {/* badge */}
      <Skeleton className="h-5 w-full max-w-sm md:h-10" /> {/* title */}
      <Skeleton className="h-4 w-16" /> {/* rating */}
      <div className="flex flex-wrap gap-1 sm:gap-2">
        <Skeleton className="h-5 w-14" /> {/* genre chips */}
        <Skeleton className="h-5 w-14" />
      </div>
      <div className="hidden space-y-3 md:block">
        <Skeleton className="h-4 w-full max-w-md" /> {/* overview */}
        <Skeleton className="h-4 w-full max-w-md" />
        <Skeleton className="h-4 w-2/3 max-w-xs" />
      </div>
      <Skeleton className="h-8 w-24 md:h-11 md:w-32" /> {/* button */}
    </div>

    {/* Poster: right */}
    <div className="flex justify-center">
      <Skeleton className="aspect-[2/3] w-24 rounded-xl sm:w-44 md:w-64 lg:w-[300px]" />
    </div>
  </div>
);

export default FeaturedMovieSkeleton;
