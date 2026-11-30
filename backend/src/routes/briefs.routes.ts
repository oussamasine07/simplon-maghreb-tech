import { Router } from 'express';
import {
  createBrief,
  deleteBrief,
  generateBrief,
  getBrief,
  listBriefs,
  updateBrief,
  validateBrief,
} from '../controllers/briefs.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { objectIdParam, validateBody } from '../middlewares/validate.js';
import { briefInputSchema } from '../validators/brief.schema.js';

export const briefsRouter = Router();

briefsRouter.use(requireAuth);
briefsRouter.param('id', objectIdParam('Brief introuvable.'));

briefsRouter.get('/', listBriefs);
briefsRouter.post('/', validateBody(briefInputSchema), createBrief);
// Déclarée avant `/:id` pour ne pas être capturée par le paramètre.
briefsRouter.post('/generate', generateBrief);
briefsRouter.get('/:id', getBrief);
briefsRouter.put('/:id', validateBody(briefInputSchema), updateBrief);
briefsRouter.patch('/:id/validate', validateBrief);
briefsRouter.delete('/:id', deleteBrief);
