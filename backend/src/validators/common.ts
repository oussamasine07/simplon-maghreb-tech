import { z } from 'zod';

/** Chaîne obligatoire (non vide après trim) avec un message unique, que le champ soit absent ou vide. */
export function requiredString(message: string) {
  return z.string({ error: message }).trim().min(1, message);
}

/** Liste de chaînes non vides (lignes vides refusées). */
export const stringListSchema = z.array(z.string().trim().min(1, 'Les éléments vides ne sont pas autorisés.'));
