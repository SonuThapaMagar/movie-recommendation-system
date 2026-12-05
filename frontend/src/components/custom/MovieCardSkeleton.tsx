import { Skeleton } from "../ui/skeleton";

const MovieCardSkeleton = () => (
  <div className="overflow-hidden rounded-lg border border-[#D5D9DE] bg-white shadow-sm">
    <Skeleton className="aspect-[3/4] w-full rounded-none" />
    <div className="space-y-2 p-3">
      <Skeleton className="h-4 w-4/5" /> {/* title */}
      <Skeleton className="h-4 w-12" /> {/* rating */}
      <Skeleton className="h-3 w-10" /> {/* year */}
      <div className="flex gap-1 pt-1">
        <Skeleton className="h-6 w-14" /> {/* genre chips */}
        <Skeleton className="h-6 w-14" />
      </div>
    </div>
  </div>
);

export default MovieCardSkeleton;
