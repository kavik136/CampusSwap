export function ListingSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="aspect-[4/3] animate-pulse bg-sand" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-20 animate-pulse rounded-full bg-sand" />
        <div className="h-4 w-3/4 animate-pulse rounded-full bg-sand" />
        <div className="h-5 w-1/3 animate-pulse rounded-full bg-sand" />
        <div className="flex items-center gap-2 pt-2">
          <div className="h-6 w-6 animate-pulse rounded-full bg-sand" />
          <div className="h-3 w-24 animate-pulse rounded-full bg-sand" />
        </div>
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ListingSkeleton key={i} />
      ))}
    </div>
  );
}
