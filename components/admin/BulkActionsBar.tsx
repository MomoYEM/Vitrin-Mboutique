"use client";

import { useState } from "react";
import type { CategoryRow } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { moveProductsAction, deleteProductsAction } from "@/lib/products/actions";

type BulkActionsBarProps = {
  selectedIds: string[];
  categories: CategoryRow[];
  currentCategoryId: string | null;
  onDeselectAll: () => void;
  onChange: () => void;
};

export function BulkActionsBar({
  selectedIds,
  categories,
  currentCategoryId,
  onDeselectAll,
  onChange,
}: BulkActionsBarProps) {
  const { showToast } = useToast();
  const [moveTargetId, setMoveTargetId] = useState("");
  const [moving, setMoving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (selectedIds.length === 0) return null;

  const moveTargets = categories.filter((c) => c.id !== currentCategoryId);

  async function handleMove() {
    if (!moveTargetId) return;
    setMoving(true);
    const result = await moveProductsAction(selectedIds, moveTargetId);
    setMoving(false);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    showToast(`${selectedIds.length} article(s) déplacé(s).`, "success");
    setMoveTargetId("");
    onDeselectAll();
    onChange();
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteProductsAction(selectedIds);
    setDeleting(false);
    setConfirmDelete(false);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    showToast(`${selectedIds.length} article(s) supprimé(s).`, "success");
    onDeselectAll();
    onChange();
  }

  return (
    <>
      <div className="sticky bottom-4 z-20 mx-auto flex w-fit max-w-full flex-wrap items-center gap-3 rounded-2xl border border-[var(--sand-line)] bg-[var(--surface)] px-4 py-3 shadow-lg">
        <span className="text-sm font-medium text-[var(--ink)]">
          {selectedIds.length} sélectionné(s)
        </span>

        {moveTargets.length > 0 && (
          <div className="flex items-center gap-1.5">
            <select
              value={moveTargetId}
              onChange={(e) => setMoveTargetId(e.target.value)}
              className="rounded-lg border border-[var(--sand-line)] bg-[var(--surface)] px-2 py-1.5 text-sm text-[var(--ink)]"
            >
              <option value="">Déplacer vers...</option>
              {moveTargets.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Button size="sm" variant="outline" onClick={handleMove} disabled={!moveTargetId || moving}>
              {moving ? "..." : "Déplacer"}
            </Button>
          </div>
        )}

        <Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)}>
          Supprimer
        </Button>
        <Button size="sm" variant="ghost" onClick={onDeselectAll}>
          Désélectionner
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={`Supprimer ${selectedIds.length} article(s) ?`}
        description="Cette action est irréversible."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
