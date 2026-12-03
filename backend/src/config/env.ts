import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV:                     z.enum(['development', 'test', 'production']).default('development'),
  PORT:                         z.coerce.number().int().positive().default(4000),
  MONGODB_URI:                  z.string().min(1, 'MONGODB_URI est obligatoire'),
  JWT_SECRET:                   z.string().min(1, 'JWT_SECRET est obligatoire'),
  JWT_EXPIRES_IN:               z.string().default('1d'),
  CORS_ORIGIN:                  z.string().default('http://localhost:5173'),

  
  AI_PROVIDER:                  z.enum(['google', 'mock']).default('mock'),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
  AI_GENERATION_MODEL:          z.string().trim().min(1)
                                  .default('gemini-3.1-flash-lite'),
  AI_EMBEDDING_MODEL:           z.string().trim().min(1)
                                  .default('gemini-embedding-001'),
  AI_EMBEDDING_DIMENSIONS:      z.coerce.number()
                                  .int()
                                  .positive()
                                  .default(3072),
}).superRefine((data, ctx) => {

  if (
    data.AI_PROVIDER === 'google' &&
    !data.GOOGLE_GENERATIVE_AI_API_KEY?.trim()
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['GOOGLE_GENERATIVE_AI_API_KEY'],
      message: 'La clé API Google est obligatoire en mode google',
    });
  }

});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Configuration invalide : vérifie ton fichier backend/.env');
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
