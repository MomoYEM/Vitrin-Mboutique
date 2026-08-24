"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSelection } from "@/providers/SelectionProvider";
import { buildWhatsappLink, buildWhatsappMessage } from "@/lib/whatsapp/buildMessage";
import { generateSummaryImage } from "@/lib/whatsapp/summaryImage";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/catalogue/EmptyState";
import { useToast } from "@/components/ui/Toast";

export function SelectionView({
  storeName,
  whatsappNumber,
  orderButtonText,
}: {
  storeName: string;
  whatsappNumber: string;
  orderButtonText: string;
}) {
  const { items, removeItem, clear } = useSelection();
  const { showToast } = useToast();
  const [generatingImage, setGeneratingImage] = useState(false);

  const message = buildWhatsappMessage(items);
  const whatsappLink = whatsappNumber ? buildWhatsappLink(whatsappNumber, message) : null;

  async function handleShareImage() {
    if (items.length === 0) return;
    setGeneratingImage(true);
    try {
      const blob = await generateSummaryImage(storeName, items);
      if (!blob) {
        showToast("Impossible de générer l'image récapitulative.", "error");
        return;
      }

      const file = new File([blob], "selection-vitrin.png", { type: "image/png" });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Ma sélection" });
        return;
      }

      // Repli : téléchargement direct si le partage de fichiers n'est pas
      // pris en charge (section 15 du cahier des charges).
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "selection-vitrin.png";
      link.click();
      URL.revokeObjectURL(url);
      showToast("Image téléchargée.", "success");
    } catch {
      showToast("Échec de la génération de l'image.", "error");
    } finally {
      setGeneratingImage(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <EmptyState message="Votre sélection est vide." />
        <Link href="/" className="text-sm font-medium underline">
          Parcourir le catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] p-3 shadow-[0_1px_2px_rgba(34,27,23,0.06),0_4px_16px_rgba(34,27,23,0.05)]"
          >
            <Image
              src={item.imageUrl}
              alt={item.categoryName ? `Article de la catégorie ${item.categoryName}` : "Article"}
              width={64}
              height={64}
              className="h-16 w-16 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--ink)]">
                {item.categoryName || "Article"} — {item.shortId}
              </p>
              {item.note && (
                <p className="truncate text-xs text-[var(--muted)]">{item.note}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--sand)] hover:text-red-600"
            >
              Retirer
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={clear}>
          Vider la sélection
        </Button>
        <Button variant="outline" onClick={handleShareImage} disabled={generatingImage}>
          {generatingImage ? "Génération..." : "Partager l'image récapitulative"}
        </Button>
      </div>

      {whatsappLink ? (
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
          <Button size="lg" className="w-full sm:w-auto">
            {orderButtonText}
          </Button>
        </a>
      ) : (
        <p className="text-sm text-red-600" role="alert">
          Le numéro WhatsApp de la boutique n&apos;est pas configuré correctement. Contactez le
          commerçant directement.
        </p>
      )}
    </div>
  );
}
