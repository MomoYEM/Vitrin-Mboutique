// Vitrin — Types de domaine utilisés côté application (au-delà des lignes DB brutes).

export type SelectedProduct = {
  id: string;
  shortId: string;
  categoryName: string;
  imageUrl: string;
  note?: string | null;
};
