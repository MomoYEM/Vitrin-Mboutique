"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

type UploadItem = {
  file: File;
  previewUrl: string;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
};

type UploadDropzoneProps = {
  mode: "main" | "gallery";
  categoryId?: string;
  productId?: string;
  onComplete: () => void;
};

const ACCEPTED = "image/jpeg,image/png,image/webp,image/heic,image/heif";

export function UploadDropzone({ mode, categoryId, productId, onComplete }: UploadDropzoneProps) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const newItems: UploadItem[] = Array.from(fileList).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
      status: "pending",
    }));
    setItems((prev) => [...prev, ...newItems]);
  }

  async function startUpload() {
    // Ne renvoie que les fichiers pas encore réussis : sinon un second clic
    // sur "Envoyer" (sans avoir nettoyé la liste) réenvoyait aussi les
    // fichiers déjà traités avec succès, créant des articles en double.
    const pendingIndexes = items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.status !== "success");

    if (pendingIndexes.length === 0) return;
    setUploading(true);

    setItems((prev) =>
      prev.map((item) => (item.status === "success" ? item : { ...item, status: "uploading" }))
    );

    const formData = new FormData();
    formData.set("mode", mode);
    if (categoryId) formData.set("categoryId", categoryId);
    if (productId) formData.set("productId", productId);
    pendingIndexes.forEach(({ item }) => formData.append("files", item.file));

    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setItems((prev) =>
          prev.map((item, index) =>
            pendingIndexes.some((p) => p.index === index)
              ? { ...item, status: "error", error: data.error ?? "Échec de l'envoi." }
              : item
          )
        );
        setUploading(false);
        return;
      }

      const results: Array<{ index: number; success: boolean; error?: string }> = data.results;

      // Les index renvoyés par le serveur sont relatifs à ce sous-lot
      // (pendingIndexes), pas à la liste complète : on les reprojette sur
      // l'index réel dans `items` avant de fusionner l'état.
      setItems((prev) =>
        prev.map((item, index) => {
          if (item.status === "success") return item;
          const pendingPosition = pendingIndexes.findIndex((p) => p.index === index);
          if (pendingPosition === -1) return item;
          const result = results.find((r) => r.index === pendingPosition);
          if (!result) return { ...item, status: "error", error: "Résultat manquant." };
          return result.success
            ? { ...item, status: "success" }
            : { ...item, status: "error", error: result.error };
        })
      );

      const anySuccess = results.some((r) => r.success);
      if (anySuccess) onComplete();
    } catch {
      setItems((prev) =>
        prev.map((item, index) =>
          pendingIndexes.some((p) => p.index === index)
            ? { ...item, status: "error", error: "Connexion réseau interrompue." }
            : item
        )
      );
    } finally {
      setUploading(false);
    }
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function clearCompleted() {
    setItems((prev) => prev.filter((item) => item.status !== "success"));
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--sand-line)] bg-[var(--sand)]/40 px-4 py-8 text-center transition-colors hover:border-[var(--store-primary)]"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        aria-label="Ajouter des photos"
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        <p className="text-sm font-medium text-[var(--ink-soft)]">
          Glissez des photos ici ou cliquez pour choisir
        </p>
        <p className="text-xs text-[var(--muted)]">
          JPEG, PNG, WebP, HEIC — 15 Mo max par fichier
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {items.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {items.map((item, index) => (
              <div key={index} className="relative aspect-square overflow-hidden rounded-lg border border-[var(--sand-line)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- prévisualisation locale avant upload */}
                <img src={item.previewUrl} alt="" className="h-full w-full object-cover" />
                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 px-1.5 py-1 text-center text-[10px] font-medium text-white",
                    item.status === "pending" && "bg-[var(--ink)]/60",
                    item.status === "uploading" && "bg-blue-600/80",
                    item.status === "success" && "bg-green-600/80",
                    item.status === "error" && "bg-red-600/80"
                  )}
                >
                  {item.status === "pending" && "En attente"}
                  {item.status === "uploading" && "Envoi..."}
                  {item.status === "success" && "Envoyé"}
                  {item.status === "error" && (item.error ?? "Erreur")}
                </div>
                {item.status !== "uploading" && item.status !== "success" && (
                  <button
                    type="button"
                    aria-label="Retirer"
                    onClick={() => removeItem(index)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button onClick={startUpload} disabled={uploading || items.every((i) => i.status === "success")}>
              {uploading ? "Envoi en cours..." : "Envoyer"}
            </Button>
            <Button variant="outline" onClick={clearCompleted} disabled={uploading}>
              Nettoyer la liste
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
