import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from './httpError.js';

export function signToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

/** Vérifie le token et renvoie l'identifiant de l'utilisateur (claim `sub`). */
export function verifyToken(token: string): string {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === 'string' || !payload.sub) throw new Error('Payload invalide');
    return payload.sub;
  } catch {
    throw new HttpError(401, 'Token invalide ou expiré.');
  }
}
