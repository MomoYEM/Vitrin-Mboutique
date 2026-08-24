export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square rounded-2xl bg-[var(--sand)]" />
          <div className="mt-2 h-3 w-2/3 rounded bg-[var(--sand)]" />
        </div>
      ))}
    </div>
  );
}
