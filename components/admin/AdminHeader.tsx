import Link from "next/link";
import { logoutAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/Button";

export function AdminHeader() {
  return (
    <header className="border-b border-[var(--sand-line)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/admin" className="flex min-w-0 items-baseline gap-2">
            <span className="font-display text-lg font-semibold text-[var(--ink)]">Vitrin</span>
            <span className="truncate text-[10px] font-medium uppercase tracking-wide text-[var(--muted)] sm:text-xs">
              Administration
            </span>
          </Link>

          {/* Déconnexion reste accessible en haut à droite sur mobile,
              où la barre de navigation passe sur une seconde ligne. */}
          <form action={logoutAction} className="sm:hidden">
            <Button type="submit" variant="outline" size="sm">
              Déconnexion
            </Button>
          </form>
        </div>

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/admin/configuration"
            className="shrink-0 rounded-full border border-[var(--sand-line)] px-3 py-1.5 text-sm font-medium text-[var(--ink-soft)] transition-colors hover:border-[var(--store-accent)] hover:text-[var(--store-accent)] sm:border-0 sm:px-0 sm:py-0"
          >
            Configuration
          </Link>
          <Link
            href="/"
            target="_blank"
            className="shrink-0 whitespace-nowrap rounded-full border border-[var(--sand-line)] px-3 py-1.5 text-sm font-medium text-[var(--ink-soft)] transition-colors hover:border-[var(--store-accent)] hover:text-[var(--store-accent)] sm:border-0 sm:px-0 sm:py-0"
          >
            Voir le site
          </Link>

          <form action={logoutAction} className="hidden sm:block">
            <Button type="submit" variant="outline" size="sm">
              Déconnexion
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}
