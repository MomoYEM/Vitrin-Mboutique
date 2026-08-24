export default function SelectionLoading() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 h-8 w-40 animate-pulse rounded bg-[var(--sand)] sm:h-9" />

      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] p-3 shadow-[0_1px_2px_rgba(34,27,23,0.06),0_4px_16px_rgba(34,27,23,0.05)]"
          >
            <div className="h-16 w-16 shrink-0 animate-pulse rounded-xl bg-[var(--sand)]" />
            <div className="flex-1">
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-[var(--sand)]" />
              <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-[var(--sand)]" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
