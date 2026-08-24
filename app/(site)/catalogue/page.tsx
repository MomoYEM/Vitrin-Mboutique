import { redirect } from "next/navigation";

// Le catalogue complet vit maintenant à la racine (/) pour que le visiteur
// tombe directement sur les produits, sans page d'accueil intermédiaire.
export default function CataloguePage() {
  redirect("/");
}
