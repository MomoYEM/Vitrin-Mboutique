import type { SelectedProduct } from "@/types/domain";

/**
 * Génère une image récapitulative de la sélection via Canvas (client
 * uniquement). Contient le nom de la boutique, les miniatures des articles
 * sélectionnés, leur identifiant court et leur catégorie.
 */
export async function generateSummaryImage(
  storeName: string,
  items: SelectedProduct[]
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;

  const columns = 3;
  const cellSize = 240;
  const padding = 24;
  const headerHeight = 90;
  const labelHeight = 46;
  const rowHeight = cellSize + labelHeight;
  const rows = Math.max(1, Math.ceil(items.length / columns));

  const width = padding * 2 + columns * cellSize;
  const height = headerHeight + padding + rows * rowHeight + padding;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Fond
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // En-tête
  ctx.fillStyle = "#111111";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(storeName, padding, 40);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#555555";
  ctx.fillText("Sélection Vitrin", padding, 68);

  // Charge toutes les images en parallèle avant de dessiner.
  const loadedImages = await Promise.all(
    items.map(
      (item) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const img = new window.Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = item.imageUrl;
        })
    )
  );

  items.forEach((item, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = padding + col * cellSize;
    const y = headerHeight + padding + row * rowHeight;

    const img = loadedImages[index];
    ctx.fillStyle = "#f3f4f6";
    ctx.fillRect(x, y, cellSize - 12, cellSize - 12);
    if (img) {
      // Recadrage centré type "object-cover"
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, x, y, cellSize - 12, cellSize - 12);
    }

    ctx.fillStyle = "#111111";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(`Article ${item.shortId}`, x, y + cellSize - 12 + 20);
    ctx.fillStyle = "#666666";
    ctx.font = "13px sans-serif";
    ctx.fillText(item.categoryName || "—", x, y + cellSize - 12 + 40);
  });

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}
