import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { isObjectIdOrHexString } from 'mongoose';
import type { ZodType } from 'zod';
import { HttpError } from '../utils/httpError.js';

/**
 * Valide `req.body` avec un schéma Zod et le remplace par la valeur parsée
 * (champs inconnus retirés, valeurs par défaut appliquées).
 * Une erreur Zod est transformée en 422 par `errorHandler`.
 */
export function validateBody(schema: ZodType): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}

/** À utiliser avec `router.param()` : un identifiant mal formé renvoie un 404 propre. */
export function objectIdParam(notFoundMessage: string) {
  return (_req: Request, _res: Response, next: NextFunction, value: string) => {
    if (!isObjectIdOrHexString(value)) throw new HttpError(404, notFoundMessage);
    next();
  };
}
