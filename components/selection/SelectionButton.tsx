"use client";

import Link from "next/link";
import { useSelection } from "@/providers/SelectionProvider";

export function SelectionButton() {
  const { count } = useSelection();

  return (
    <Link
      href="/selection"
      className="relative inline-flex items-center gap-1.5 rounded-full border border-[var(--sand-line)] px-3.5 py-1.5 text-sm font-medium text-[var(--ink-soft)] hover:bg-[var(--sand)]"
      aria-label={`Sélection, ${count} article${count > 1 ? "s" : ""}`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      <span className="hidden sm:inline">Sélection</span>
      {count > 0 && (
        // key={count} force React à remonter ce span à chaque changement de
        // quantité, ce qui relance l'animation CSS "bump" (retour visuel
        // immédiat à l'ajout/retrait, sans state ni effet React).
        <span
          key={count}
          className="animate-bump flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold"
          style={{
            backgroundColor: "var(--store-primary)",
            color: "var(--store-primary-foreground)",
          }}
        >
          {count}
        </span>
      )}
    </Link>
  );
}
