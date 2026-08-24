export function CategoryTabsSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden" aria-hidden="true">
      {[72, 96, 84, 64].map((width, i) => (
        <div
          key={i}
          className="h-9 shrink-0 animate-pulse rounded-full bg-[var(--sand)]"
          style={{ width }}
        />
      ))}
    </div>
  );
}
