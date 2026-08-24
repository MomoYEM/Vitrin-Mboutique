export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--sand-line)] bg-[var(--sand)]/40 p-10 text-center text-sm text-[var(--muted)]">
      {message}
    </div>
  );
}
