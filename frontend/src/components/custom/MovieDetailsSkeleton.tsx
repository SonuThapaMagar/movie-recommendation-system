import { Skeleton } from "../ui/skeleton";

const MovieDetailsSkeleton = () => (
  <div
    className="min-h-screen bg-background"
    aria-busy="true"
    aria-label="Loading movie details"
  >
    <section className="bg-[#173D58]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8 lg:py-16">
        {/* Poster */}
        <div className="mx-auto w-52 shrink-0 sm:mx-0 sm:w-64">
          <Skeleton className="aspect-[2/3] w-full rounded-lg bg-white/20" />
        </div>

        {/* Info */}
        <div className="w-full space-y-4">
          <Skeleton className="h-8 w-2/3 bg-white/20 sm:h-10" /> {/* title */}
          <Skeleton className="h-4 w-40 bg-white/20" /> {/* release date */}
          <Skeleton className="h-5 w-16 bg-white/20" /> {/* rating */}
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full bg-white/20" />
            <Skeleton className="h-6 w-20 rounded-full bg-white/20" />
            <Skeleton className="h-6 w-20 rounded-full bg-white/20" />
          </div>
          <div className="max-w-2xl space-y-2 pt-4">
            {" "}
            {/* overview */}
            <Skeleton className="h-4 w-full bg-white/20" />
            <Skeleton className="h-4 w-full bg-white/20" />
            <Skeleton className="h-4 w-3/4 bg-white/20" />
          </div>
        </div>
      </div>
    </section>
  </div>
);

export default MovieDetailsSkeleton;
