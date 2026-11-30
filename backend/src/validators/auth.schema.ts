import { z } from 'zod';
import { requiredString } from './common.js';

const emailSchema = requiredString("L'adresse e-mail est obligatoire.").toLowerCase();

export const registerSchema = z.object({
  name: requiredString('Le nom est obligatoire.').max(100, 'Le nom ne doit pas dépasser 100 caractères.'),
  email: emailSchema.pipe(z.email({ error: "L'adresse e-mail est invalide." })),
  password: z
    .string({ error: 'Le mot de passe est obligatoire.' })
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères.'),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: 'Le mot de passe est obligatoire.' }).min(1, 'Le mot de passe est obligatoire.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
