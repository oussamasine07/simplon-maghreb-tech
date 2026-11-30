import { z } from 'zod';
import { DOCUMENT_TYPES } from '../models/Document.js';
import { paginationQuerySchema } from '../utils/pagination.js';
import { requiredString } from './common.js';

export const documentInputSchema = z.object({
  title: requiredString('Le titre est obligatoire.').max(200, 'Le titre ne doit pas dépasser 200 caractères.'),
  type: z.enum(DOCUMENT_TYPES, { error: `Le type doit être l'un des suivants : ${DOCUMENT_TYPES.join(', ')}.` }),
  source: z
    .string()
    .trim()
    .max(500, 'La source ne doit pas dépasser 500 caractères.')
    .nullish()
    .transform((value) => value || null),
  content: requiredString('Le contenu est obligatoire.'),
});

export const listDocumentsQuerySchema = paginationQuerySchema.extend({
  type: z.enum(DOCUMENT_TYPES).optional(),
  q: z.string().trim().optional(),
});

export type DocumentInput = z.infer<typeof documentInputSchema>;
