import { Router } from 'express';
import { listCompetences } from '../controllers/competences.controller.js';
import { requireAuth } from '../middlewares/auth.js';

export const competencesRouter = Router();

competencesRouter.get('/', requireAuth, listCompetences);
