import { Router } from 'express';
import { ask } from '../controllers/ask.controller.js';
import { requireAuth } from '../middlewares/auth.js';

export const askRouter = Router();

askRouter.post('/', requireAuth, ask);
