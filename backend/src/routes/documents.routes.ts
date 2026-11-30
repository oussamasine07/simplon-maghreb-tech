import { Router } from 'express';
import {
  createDocument,
  deleteDocument,
  getDocument,
  indexDocument,
  listDocuments,
  updateDocument,
} from '../controllers/documents.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { objectIdParam, validateBody } from '../middlewares/validate.js';
import { documentInputSchema } from '../validators/document.schema.js';

export const documentsRouter = Router();

documentsRouter.use(requireAuth);
documentsRouter.param('id', objectIdParam('Document introuvable.'));

documentsRouter.get('/', listDocuments);
documentsRouter.post('/', validateBody(documentInputSchema), createDocument);
documentsRouter.get('/:id', getDocument);
documentsRouter.put('/:id', validateBody(documentInputSchema), updateDocument);
documentsRouter.delete('/:id', deleteDocument);
documentsRouter.post('/:id/index', indexDocument);
