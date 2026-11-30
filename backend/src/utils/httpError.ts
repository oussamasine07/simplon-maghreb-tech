export type ValidationErrors = Record<string, string[]>;

/** Erreur HTTP « métier », convertie en réponse JSON par le middleware `errorHandler`. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: ValidationErrors,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const VALIDATION_MESSAGE = 'Les données fournies sont invalides.';

/** Erreur 422 au format commun `{ message, errors: { champ: [messages] } }`. */
export class ValidationError extends HttpError {
  constructor(errors: ValidationErrors, message = VALIDATION_MESSAGE) {
    super(422, message, errors);
    this.name = 'ValidationError';
  }
}
