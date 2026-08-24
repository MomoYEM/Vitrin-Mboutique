export default function ArticleLoading() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-4 h-5 w-40 animate-pulse rounded bg-[var(--sand)]" />

      <div className="flex flex-col gap-3">
        <div className="aspect-square animate-pulse rounded-2xl bg-[var(--sand)]" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 w-16 shrink-0 animate-pulse rounded-lg bg-[var(--sand)]" />
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <div className="h-3 w-24 animate-pulse rounded bg-[var(--sand)]" />
        <div className="h-6 w-3/4 animate-pulse rounded bg-[var(--sand)]" />
        <div className="h-11 w-48 animate-pulse rounded-full bg-[var(--sand)]" />
      </div>
    </main>
  );
}
