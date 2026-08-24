"use client";

import { useState } from "react";
import type { CategoryRow } from "@/types/database";
import {
  createCategoryAction,
  renameCategoryAction,
  toggleCategoryVisibilityAction,
  deleteCategoryAction,
  reorderCategoriesAction,
} from "@/lib/categories/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils/cn";

type CategorySidebarProps = {
  categories: CategoryRow[];
  selectedCategoryId: string | null;
  productCountByCategory: Record<string, number>;
  onSelectCategory: (categoryId: string | null) => void;
  onCategoriesChange: () => void;
};

type MenuAction = {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
};

export function CategorySidebar({
  categories,
  selectedCategoryId,
  productCountByCategory,
  onSelectCategory,
  onCategoriesChange,
}: CategorySidebarProps) {
  const { showToast } = useToast();
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  // Replié par défaut : sur mobile ça évite de pousser le catalogue vers le
  // bas ; sur desktop une classe `sm:` force l'affichage même à `false`.
  const [expanded, setExpanded] = useState(false);

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const menuCategory = categories.find((c) => c.id === menuOpenId) ?? null;
  const renamingCategory = categories.find((c) => c.id === renamingId) ?? null;
  const selectedCategory = categories.find((c) => c.id === selectedCategoryId) ?? null;

  async function handleCreate() {
    if (!newName.trim()) return;
    setCreating(true);
    const result = await createCategoryAction(newName.trim());
    setCreating(false);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    setNewName("");
    onCategoriesChange();
  }

  async function handleRename() {
    if (!renamingId || !renameValue.trim()) return;
    const result = await renameCategoryAction(renamingId, renameValue.trim());
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    setRenamingId(null);
    onCategoriesChange();
  }

  async function handleToggleVisibility(category: CategoryRow) {
    const result = await toggleCategoryVisibilityAction(category.id, !category.is_visible);
    setMenuOpenId(null);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    onCategoriesChange();
  }

  async function handleMove(categoryId: string, direction: -1 | 1) {
    const index = categories.findIndex((c) => c.id === categoryId);
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const reordered = [...categories];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    const result = await reorderCategoriesAction(reordered.map((c) => c.id));
    setMenuOpenId(null);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    onCategoriesChange();
  }

  async function handleDelete() {
    if (!pendingDeleteId) return;
    setDeleting(true);
    const result = await deleteCategoryAction(pendingDeleteId);
    setDeleting(false);
    setPendingDeleteId(null);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    if (selectedCategoryId === pendingDeleteId) onSelectCategory(null);
    onCategoriesChange();
  }

  const menuActions: MenuAction[] = menuCategory
    ? [
        {
          label: "Renommer la catégorie",
          icon: "✎",
          onClick: () => {
            setRenamingId(menuCategory.id);
            setRenameValue(menuCategory.name);
            setMenuOpenId(null);
          },
        },
        {
          label: "Déplacer vers le haut",
          icon: "↑",
          onClick: () => handleMove(menuCategory.id, -1),
          disabled: categories.findIndex((c) => c.id === menuCategory.id) === 0,
        },
        {
          label: "Déplacer vers le bas",
          icon: "↓",
          onClick: () => handleMove(menuCategory.id, 1),
          disabled: categories.findIndex((c) => c.id === menuCategory.id) === categories.length - 1,
        },
        {
          label: menuCategory.is_visible
            ? "Masquer aux clients"
            : "Afficher aux clients",
          icon: menuCategory.is_visible ? "🚫" : "👁",
          onClick: () => handleToggleVisibility(menuCategory),
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl border border-[var(--sand-line)] bg-[var(--surface)] shadow-sm">
        {/* En-tête toujours visible : bascule le repli sur mobile, ignoré
            visuellement sur desktop (sm:hidden sur le chevron seul ne
            suffirait pas, donc on cache tout le bouton et on force
            l'ouverture du contenu via sm:block plus bas). */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-center justify-between px-3 py-3 text-left sm:hidden"
          aria-expanded={expanded}
        >
          <span className="text-sm font-semibold text-[var(--ink)]">
            Catégories
            <span className="ml-1.5 font-normal text-[var(--muted)]">({categories.length})</span>
          </span>
          <span
            className={cn(
              "text-[var(--muted)] transition-transform",
              expanded && "rotate-180"
            )}
            aria-hidden="true"
          >
            ▾
          </span>
        </button>

        {/* Résumé de la catégorie active, visible seulement quand le
            panneau est replié sur mobile — évite de perdre le contexte. */}
        {!expanded && (
          <div className="border-t border-[var(--sand-line)] px-3 py-2.5 text-sm text-[var(--ink-soft)] sm:hidden">
            {selectedCategory ? selectedCategory.name : "Toutes les catégories"}
          </div>
        )}

        <div className={cn("flex-col gap-1 p-2 pt-0 sm:flex sm:pt-2", expanded ? "flex" : "hidden")}>
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className={cn(
              "flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors",
              selectedCategoryId === null
                ? "bg-[var(--store-primary)] text-[var(--store-primary-foreground)]"
                : "text-[var(--ink-soft)] hover:bg-[var(--sand)]"
            )}
          >
            Toutes les catégories
          </button>

          {categories.map((category) => (
            <div
              key={category.id}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2 py-1 transition-colors",
                selectedCategoryId === category.id
                  ? "bg-[var(--store-primary)]/10"
                  : "hover:bg-[var(--sand)]/60"
              )}
            >
              <button
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className={cn(
                  "flex-1 truncate py-2 text-left text-sm font-medium",
                  !category.is_visible && "text-[var(--muted)] italic",
                  selectedCategoryId === category.id
                    ? "text-[var(--store-primary)]"
                    : "text-[var(--ink-soft)]"
                )}
              >
                {category.name}
                <span className="ml-1.5 text-xs text-[var(--muted)]">
                  ({productCountByCategory[category.id] ?? 0})
                </span>
                {!category.is_visible && <span className="ml-1.5 text-xs">(masquée)</span>}
              </button>

              <button
                type="button"
                aria-label={`Actions pour la catégorie ${category.name}`}
                onClick={() => setMenuOpenId(category.id)}
                className="flex shrink-0 items-center justify-center rounded-full h-9 w-9 text-[var(--muted)] transition-colors hover:bg-[var(--sand)] hover:text-[var(--ink)]"
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <circle cx="10" cy="4" r="1.6" />
                  <circle cx="10" cy="10" r="1.6" />
                  <circle cx="10" cy="16" r="1.6" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Input
          placeholder="Nouvelle catégorie"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          className="!py-2"
        />
        <Button size="sm" onClick={handleCreate} disabled={creating || !newName.trim()}>
          Ajouter
        </Button>
      </div>

      {/* Menu d'actions : chaque option est une carte tactile avec un badge
          d'icône, une vraie surface de survol et de la profondeur — pas
          juste une liste de texte empilé. */}
      <Dialog
        open={menuCategory !== null}
        onClose={() => setMenuOpenId(null)}
        title={menuCategory?.name ?? ""}
        className="max-w-sm"
      >
        {menuCategory && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              {menuActions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  disabled={action.disabled}
                  className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors hover:border-[var(--sand-line)] hover:bg-[var(--sand)] disabled:pointer-events-none disabled:opacity-40"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--sand)] text-base text-[var(--ink-soft)] shadow-sm transition-colors group-hover:bg-[var(--surface)]">
                    {action.icon}
                  </span>
                  <span className="text-sm font-medium text-[var(--ink)]">{action.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setPendingDeleteId(menuCategory.id);
                setMenuOpenId(null);
              }}
              className="group flex items-center gap-3 rounded-xl bg-red-50 px-3 py-2.5 text-left transition-colors hover:bg-red-100"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-base text-red-600 shadow-sm">
                🗑
              </span>
              <span className="text-sm font-medium text-red-700">Supprimer la catégorie</span>
            </button>

            <Button variant="outline" onClick={() => setMenuOpenId(null)}>
              Fermer
            </Button>
          </div>
        )}
      </Dialog>

      {/* Renommer : formulaire simple, dans sa propre boîte de dialogue. */}
      <Dialog
        open={renamingCategory !== null}
        onClose={() => setRenamingId(null)}
        title="Renommer la catégorie"
        className="max-w-sm"
      >
        <div className="flex flex-col gap-3">
          <Input
            label="Nouveau nom"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleRename()}
          />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setRenamingId(null)} className="flex-1">
              Annuler
            </Button>
            <Button onClick={handleRename} disabled={!renameValue.trim()} className="flex-1">
              Enregistrer
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Supprimer la catégorie ?"
        description="Cette action est irréversible. La catégorie doit être vide."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
