"use client";

import { useSelection } from "@/providers/SelectionProvider";
import { shortIdFromUuid } from "@/lib/utils/shortId";
import { Button } from "@/components/ui/Button";

export function ArticleSelectionActions({
  productId,
  categoryName,
  imageUrl,
  note,
}: {
  productId: string;
  categoryName: string;
  imageUrl: string;
  note: string | null;
}) {
  const { isSelected, addItem, removeItem } = useSelection();
  const selected = isSelected(productId);

  function handleToggle() {
    if (selected) {
      removeItem(productId);
    } else {
      addItem({
        id: productId,
        shortId: shortIdFromUuid(productId),
        categoryName,
        imageUrl,
        note,
      });
    }
  }

  return (
    <Button size="lg" variant={selected ? "outline" : "primary"} onClick={handleToggle}>
      {selected ? "Retirer de la sélection" : "Ajouter à la sélection"}
    </Button>
  );
}
