import type { Request, Response } from 'express';
import { z } from 'zod';
import { COMPETENCE_TYPES, Competence } from '../models/Competence.js';

const listCompetencesQuerySchema = z.object({
  type: z.enum(COMPETENCE_TYPES).optional(),
});

export async function listCompetences(req: Request, res: Response): Promise<void> {
  const { type } = listCompetencesQuerySchema.parse(req.query);
  const competences = await Competence.find(type ? { type } : {}).sort({ type: 1, _id: 1 });
  res.json({ data: competences });
}
