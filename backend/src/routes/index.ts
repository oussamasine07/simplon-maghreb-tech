import { Router } from 'express';
import { askRouter } from './ask.routes.js';
import { authRouter } from './auth.routes.js';
import { briefsRouter } from './briefs.routes.js';
import { competencesRouter } from './competences.routes.js';
import { documentsRouter } from './documents.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/competences', competencesRouter);
apiRouter.use('/documents', documentsRouter);
apiRouter.use('/briefs', briefsRouter);
apiRouter.use('/ask', askRouter);
