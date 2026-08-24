/**
 * Dérive un identifiant court et lisible à partir de l'UUID d'un article,
 * pour que le commerçant puisse le reconnaître facilement dans un message
 * WhatsApp (ex: "A7C2F9"). Ce n'est pas un identifiant stocké séparément :
 * il est calculé à la volée à partir de l'UUID existant.
 */
export function shortIdFromUuid(uuid: string): string {
  return uuid.replace(/-/g, "").slice(0, 6).toUpperCase();
}
