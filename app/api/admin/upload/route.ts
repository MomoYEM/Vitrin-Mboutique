import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { getServerSession } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  processUploadedImage,
  processGalleryImage,
  isAcceptedImageType,
  MAX_UPLOAD_BYTES,
} from "@/lib/images/process";
import { mainImagePath, galleryImagePath } from "@/lib/images/filename";

export const runtime = "nodejs";

type UploadResult = {
  index: number;
  fileName: string;
  success: boolean;
  productId?: string;
  imageUrl?: string;
  error?: string;
};

/**
 * Upload d'une ou plusieurs images.
 *
 * mode=main (défaut) : crée un nouvel article par image (photo principale)
 *   dans la catégorie donnée.
 * mode=gallery : ajoute les images comme photos supplémentaires à un
 *   article existant (productId requis).
 *
 * Chaque fichier est traité indépendamment : un échec individuel n'annule
 * pas les autres envois (section 16.3 du cahier des charges).
 */
export async function POST(request: NextRequest) {
  try {
    return await handleUpload(request);
  } catch (err) {
    // Filet de sécurité : une exception avant/entre les traitements par
    // fichier (session, lecture du formulaire, client Supabase non
    // configuré...) doit renvoyer une erreur exploitable, pas un 500 brut.
    console.error("[UPLOAD] Erreur inattendue:", err);
    return NextResponse.json({ error: "Une erreur inattendue est survenue." }, { status: 500 });
  }
}

async function handleUpload(request: NextRequest) {
  const user = await getServerSession();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const formData = await request.formData();
  const mode = String(formData.get("mode") ?? "main");
  const categoryId = formData.get("categoryId");
  const productId = formData.get("productId");
  const files = formData.getAll("files").filter((f): f is File => f instanceof File);

  if (files.length === 0) {
    return NextResponse.json({ error: "Aucun fichier fourni." }, { status: 400 });
  }

  if (mode === "main" && typeof categoryId !== "string") {
    return NextResponse.json({ error: "Catégorie manquante." }, { status: 400 });
  }

  if (mode === "gallery" && typeof productId !== "string") {
    return NextResponse.json({ error: "Article manquant." }, { status: 400 });
  }

  // La session admin est vérifiée plus haut (getServerSession → 401 sinon).
  // Une fois cette vérification faite, toutes les écritures passent par le
  // client service_role : le client basé sur les cookies n'est pas reconnu
  // comme `authenticated` par PostgREST dans ce Route Handler, ce qui faisait
  // échouer les INSERT avec une violation RLS (code 42501).
  const admin = createAdminClient();
  const results: UploadResult[] = [];

  for (const [index, file] of files.entries()) {
    try {
      if (file.size > MAX_UPLOAD_BYTES) {
        results.push({ index, fileName: file.name, success: false, error: "Fichier trop volumineux." });
        continue;
      }
      if (!isAcceptedImageType(file.type)) {
        results.push({ index, fileName: file.name, success: false, error: "Format non pris en charge." });
        continue;
      }

      const arrayBuffer = await file.arrayBuffer();
      const inputBuffer = Buffer.from(arrayBuffer);

      if (mode === "gallery") {
        const processed = await processGalleryImage(inputBuffer);
        const path = galleryImagePath(productId as string);

        const { error: uploadError } = await admin.storage
          .from("products")
          .upload(path, processed.buffer, { contentType: processed.contentType, upsert: false });
        if (uploadError) {
          console.error(`Échec upload Storage (${file.name}):`, uploadError.message, uploadError);
          results.push({ index, fileName: file.name, success: false, error: "Échec de l'envoi." });
          continue;
        }

        const { data: publicUrlData } = admin.storage.from("products").getPublicUrl(path);

        const { count } = await admin
          .from("product_images")
          .select("id", { count: "exact", head: true })
          .eq("product_id", productId as string);

        const { error: insertError } = await admin.from("product_images").insert({
          product_id: productId as string,
          image_url: publicUrlData.publicUrl,
          image_path: path,
          display_order: count ?? 0,
        });

        if (insertError) {
          console.error(`Échec insertion product_images (${file.name}):`, insertError.message, insertError);
          await admin.storage.from("products").remove([path]);
          results.push({ index, fileName: file.name, success: false, error: "Échec de l'enregistrement." });
          continue;
        }

        results.push({
          index,
          fileName: file.name,
          success: true,
          productId: productId as string,
          imageUrl: publicUrlData.publicUrl,
        });
        continue;
      }

      // mode === "main" : crée un nouvel article
      const newProductId = randomUUID();
      console.log(`[UPLOAD] fichier=${file.name} taille=${file.size} type=${file.type}`);
      const processed = await processUploadedImage(inputBuffer);
      console.log(`[UPLOAD] sharp OK -> webp ${processed.buffer.length} octets`);
      const path = mainImagePath(newProductId);

      const { error: uploadError } = await admin.storage
        .from("products")
        .upload(path, processed.buffer, { contentType: processed.contentType, upsert: false });
      if (uploadError) {
        console.error(
          `[UPLOAD] ÉCHEC Storage (${file.name}) path=${path}:`,
          uploadError.message,
          JSON.stringify(uploadError, Object.getOwnPropertyNames(uploadError))
        );
        results.push({ index, fileName: file.name, success: false, error: "Échec de l'envoi." });
        continue;
      }
      console.log(`[UPLOAD] Storage OK -> ${path}`);

      const { data: publicUrlData } = admin.storage.from("products").getPublicUrl(path);

      const { count } = await admin
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("category_id", categoryId as string);

      const { error: insertError } = await admin.from("products").insert({
        id: newProductId,
        category_id: categoryId as string,
        main_image_url: publicUrlData.publicUrl,
        main_image_path: path,
        display_order: count ?? 0,
      });

      if (insertError) {
        console.error(
          `[UPLOAD] ÉCHEC insertion products (${file.name}):`,
          insertError.message,
          `code=${insertError.code}`,
          `details=${insertError.details}`
        );
        await admin.storage.from("products").remove([path]);
        results.push({ index, fileName: file.name, success: false, error: "Échec de l'enregistrement." });
        continue;
      }

      console.log(`[UPLOAD] Article créé: ${newProductId} (${file.name})`);
      results.push({
        index,
        fileName: file.name,
        success: true,
        productId: newProductId,
        imageUrl: publicUrlData.publicUrl,
      });
    } catch (err) {
      console.error("Erreur de traitement d'image:", err);
      results.push({ index, fileName: file.name, success: false, error: "Fichier invalide ou corrompu." });
    }
  }

  return NextResponse.json({ results });
}
