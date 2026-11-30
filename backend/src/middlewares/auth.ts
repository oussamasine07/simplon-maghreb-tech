import type { NextFunction, Request, Response } from 'express';
import { User, type UserDocument } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { verifyToken } from '../utils/jwt.js';

/** Exige un header `Authorization: Bearer <token>` valide et charge `req.user`. */
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const [scheme, token] = req.get('authorization')?.split(' ') ?? [];

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Authentification requise.');
  }

  const user = await User.findById(verifyToken(token));
  if (!user) {
    throw new HttpError(401, 'Token invalide ou expiré.');
  }

  req.user = user;
  next();
}

/** Renvoie l'utilisateur authentifié (à utiliser derrière `requireAuth`). */
export function getAuthUser(req: Pick<Request, 'user'>): UserDocument {
  if (!req.user) throw new HttpError(401, 'Authentification requise.');
  return req.user;
}
