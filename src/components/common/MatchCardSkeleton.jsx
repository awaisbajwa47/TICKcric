export default function MatchCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]"
    >
      <div className="skeleton-shimmer h-36 w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton-shimmer h-4 w-2/3 rounded-md" />
        <div className="flex justify-between gap-3">
          <div className="skeleton-shimmer h-3.5 w-1/3 rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-1/4 rounded-md" />
        </div>
        <div className="border-t border-[#213B33] pt-4">
          <div className="skeleton-shimmer h-10 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
