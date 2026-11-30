import type { UserDocument } from '../models/User.js';

declare global {
  namespace Express {
    interface Request {
      /** Renseigné par le middleware `requireAuth`. */
      user?: UserDocument;
    }
  }
}

export {};
