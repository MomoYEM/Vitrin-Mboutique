"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductRow, ProductImageRow, CategoryRow } from "@/types/database";
import { Dialog } from "@/components/ui/Dialog";
import { Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import {
  updateProductNoteAction,
  deleteProductsAction,
  deleteGalleryImageAction,
  moveProductsAction,
} from "@/lib/products/actions";
import { UploadDropzone } from "./UploadDropzone";

type ProductEditDialogProps = {
  open: boolean;
  onClose: () => void;
  product: ProductRow;
  images: ProductImageRow[];
  categories: CategoryRow[];
  onChange: () => void;
};

export function ProductEditDialog({
  open,
  onClose,
  product,
  images,
  categories,
  onChange,
}: ProductEditDialogProps) {
  const { showToast } = useToast();
  const [note, setNote] = useState(product.note ?? "");
  const [savingNote, setSavingNote] = useState(false);
  const [moveTargetId, setMoveTargetId] = useState("");
  const [moving, setMoving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSaveNote() {
    setSavingNote(true);
    const result = await updateProductNoteAction(product.id, note);
    setSavingNote(false);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    showToast("Note enregistrée.", "success");
    onChange();
  }

  async function handleDeleteGalleryImage(image: ProductImageRow) {
    const result = await deleteGalleryImageAction(product.id, image.id, image.image_path);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    onChange();
  }

  async function handleMove() {
    if (!moveTargetId) return;
    setMoving(true);
    const result = await moveProductsAction([product.id], moveTargetId);
    setMoving(false);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    showToast("Article déplacé.", "success");
    setMoveTargetId("");
    onChange();
    onClose();
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteProductsAction([product.id]);
    setDeleting(false);
    setConfirmDelete(false);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    showToast("Article supprimé.", "success");
    onChange();
    onClose();
  }

  const otherCategories = categories.filter((c) => c.id !== product.category_id);

  return (
    <>
      <Dialog open={open} onClose={onClose} title="Modifier l'article" className="max-w-lg">
        <div className="flex flex-col gap-5 max-h-[70vh] overflow-y-auto pr-1">
          <div className="flex justify-center">
            <Image
              src={product.main_image_url}
              alt="Photo principale de l'article"
              width={200}
              height={200}
              className="rounded-lg object-cover"
            />
          </div>

          <div>
            <Textarea
              label="Note (facultatif)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={1000}
              rows={4}
              hint={`${note.length}/1000 caractères`}
            />
            <Button size="sm" className="mt-2" onClick={handleSaveNote} disabled={savingNote}>
              {savingNote ? "Enregistrement..." : "Enregistrer la note"}
            </Button>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-[var(--ink)]">
              Photos supplémentaires
            </h3>
            {images.length > 0 && (
              <div className="mb-3 grid grid-cols-4 gap-2">
                {images.map((image) => (
                  <div key={image.id} className="relative aspect-square overflow-hidden rounded-lg border border-[var(--sand-line)]">
                    <Image src={image.image_url} alt="Photo supplémentaire" width={100} height={100} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      aria-label="Supprimer cette photo"
                      onClick={() => handleDeleteGalleryImage(image)}
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
            <UploadDropzone mode="gallery" productId={product.id} onComplete={onChange} />
          </div>

          {otherCategories.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-[var(--ink)]">
                Déplacer vers une autre catégorie
              </h3>
              <div className="flex gap-2">
                <select
                  value={moveTargetId}
                  onChange={(e) => setMoveTargetId(e.target.value)}
                  className="flex-1 rounded-lg border border-[var(--sand-line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
                >
                  <option value="">Choisir une catégorie...</option>
                  {otherCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <Button variant="outline" onClick={handleMove} disabled={!moveTargetId || moving}>
                  {moving ? "..." : "Déplacer"}
                </Button>
              </div>
            </div>
          )}

          <div className="border-t border-[var(--sand-line)] pt-4">
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Supprimer l&apos;article
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer cet article ?"
        description="Cette action est irréversible : la photo et ses photos supplémentaires seront définitivement supprimées."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
