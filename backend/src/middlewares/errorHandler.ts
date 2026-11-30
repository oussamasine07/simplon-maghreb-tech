import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { HttpError, VALIDATION_MESSAGE, type ValidationErrors } from '../utils/httpError.js';

function formatZodError(error: ZodError): ValidationErrors {
  const errors: ValidationErrors = {};
  for (const issue of error.issues) {
    const field = issue.path.map(String).join('.') || 'body';
    (errors[field] ??= []).push(issue.message);
  }
  return errors;
}

function formatMongooseError(error: mongoose.Error.ValidationError): ValidationErrors {
  const errors: ValidationErrors = {};
  for (const [field, detail] of Object.entries(error.errors)) {
    errors[field] = [detail.message];
  }
  return errors;
}

function isJsonSyntaxError(error: unknown): boolean {
  return error instanceof SyntaxError && (error as { type?: string }).type === 'entity.parse.failed';
}

/** Dernier middleware : convertit toute erreur en réponse JSON, sans jamais exposer la stack. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(422).json({ message: VALIDATION_MESSAGE, errors: formatZodError(err) });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(422).json({ message: VALIDATION_MESSAGE, errors: formatMongooseError(err) });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json(err.errors ? { message: err.message, errors: err.errors } : { message: err.message });
    return;
  }

  if (isJsonSyntaxError(err)) {
    res.status(400).json({ message: "Le corps de la requête n'est pas un JSON valide." });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Une erreur interne est survenue.' });
};
