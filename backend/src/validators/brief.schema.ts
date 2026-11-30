import { z } from 'zod';
import { BRIEF_MODES, BRIEF_ORIGINS, BRIEF_STATUSES, COMPETENCE_LEVELS } from '../models/Brief.js';
import { paginationQuerySchema } from '../utils/pagination.js';
import { requiredString, stringListSchema } from './common.js';

export const briefInputSchema = z.object({
  title: requiredString('Le titre est obligatoire.').max(200, 'Le titre ne doit pas dépasser 200 caractères.'),
  context: requiredString('Le contexte est obligatoire.'),
  userStories: stringListSchema.default([]),
  modalites: z.object(
    {
      mode: z.enum(BRIEF_MODES, { error: 'Le mode doit être « individuel » ou « groupe ».' }),
      dureeJours: z
        .number({ error: 'La durée (en jours) est obligatoire.' })
        .int('La durée doit être un nombre entier de jours.')
        .min(1, "La durée doit être d'au moins 1 jour."),
    },
    { error: 'Les modalités (mode, dureeJours) sont obligatoires.' },
  ),
  livrables: stringListSchema.default([]),
  criteresPerformance: stringListSchema.default([]),
  modalitesEvaluation: requiredString("Les modalités d'évaluation sont obligatoires."),
  competences: z
    .array(
      z.object({
        code: requiredString('Le code de compétence est obligatoire.'),
        niveau: z.enum(COMPETENCE_LEVELS, { error: 'Le niveau doit être N1, N2 ou N3.' }),
      }),
    )
    .default([]),
});

export const listBriefsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(BRIEF_STATUSES).optional(),
  origin: z.enum(BRIEF_ORIGINS).optional(),
});

export type BriefInput = z.infer<typeof briefInputSchema>;
