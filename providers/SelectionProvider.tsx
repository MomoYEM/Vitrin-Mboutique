"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { SelectedProduct } from "@/types/domain";

const STORAGE_KEY = "vitrin-selection";

type SelectionContextValue = {
  items: SelectedProduct[];
  isSelected: (productId: string) => boolean;
  addItem: (item: SelectedProduct) => void;
  removeItem: (productId: string) => void;
  toggleItem: (item: SelectedProduct) => void;
  clear: () => void;
  count: number;
};

const SelectionContext = createContext<SelectionContextValue | null>(null);

// La sélection vit dans localStorage (jamais en base, voir section 14 du
// cahier des charges). On la synchronise avec React via useSyncExternalStore
// plutôt qu'un useState+useEffect : c'est le mécanisme prévu par React pour
// lire un système externe sans risque de désynchronisation SSR/client ni
// d'appel de setState depuis un effect.

let cachedItems: SelectedProduct[] | null = null;
const listeners = new Set<() => void>();

function readFromStorage(): SelectedProduct[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function getSnapshot(): SelectedProduct[] {
  if (cachedItems === null) {
    cachedItems = readFromStorage();
  }
  return cachedItems;
}

// Référence figée : useSyncExternalStore exige que getServerSnapshot()
// renvoie la même référence tant que rien n'a changé, sinon React détecte
// une boucle infinie ("should be cached"). Un tableau littéral `[]` recréé
// à chaque appel viole cette règle.
const EMPTY_ITEMS: SelectedProduct[] = [];

function getServerSnapshot(): SelectedProduct[] {
  return EMPTY_ITEMS;
}

function writeItems(next: SelectedProduct[]) {
  cachedItems = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  listeners.forEach((listener) => listener());
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);

  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY) {
      cachedItems = readFromStorage();
      onStoreChange();
    }
  }
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function SelectionProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isSelected = useCallback(
    (productId: string) => items.some((item) => item.id === productId),
    [items]
  );

  const addItem = useCallback((item: SelectedProduct) => {
    const current = getSnapshot();
    if (current.some((p) => p.id === item.id)) return;
    writeItems([...current, item]);
  }, []);

  const removeItem = useCallback((productId: string) => {
    writeItems(getSnapshot().filter((item) => item.id !== productId));
  }, []);

  const toggleItem = useCallback((item: SelectedProduct) => {
    const current = getSnapshot();
    writeItems(
      current.some((p) => p.id === item.id)
        ? current.filter((p) => p.id !== item.id)
        : [...current, item]
    );
  }, []);

  const clear = useCallback(() => writeItems([]), []);

  const value = useMemo<SelectionContextValue>(
    () => ({ items, isSelected, addItem, removeItem, toggleItem, clear, count: items.length }),
    [items, isSelected, addItem, removeItem, toggleItem, clear]
  );

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error("useSelection doit être utilisé à l'intérieur de SelectionProvider");
  return ctx;
}
