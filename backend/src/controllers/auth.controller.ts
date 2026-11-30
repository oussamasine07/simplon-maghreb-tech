import type { Request, Response } from 'express';
import { getAuthUser } from '../middlewares/auth.js';
import { User, type UserDocument } from '../models/User.js';
import { HttpError, ValidationError } from '../utils/httpError.js';
import { signToken } from '../utils/jwt.js';
import type { LoginInput, RegisterInput } from '../validators/auth.schema.js';

function authResponse(user: UserDocument) {
  return { token: signToken(user.id), user };
}

export async function register(req: Request<object, unknown, RegisterInput>, res: Response): Promise<void> {
  const { name, email, password } = req.body;

  if (await User.exists({ email })) {
    throw new ValidationError({ email: ['Cette adresse e-mail est déjà utilisée.'] });
  }

  const user = await User.create({ name, email, password });
  res.status(201).json(authResponse(user));
}

export async function login(req: Request<object, unknown, LoginInput>, res: Response): Promise<void> {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new HttpError(401, 'Identifiants invalides.');
  }

  res.json(authResponse(user));
}

export function me(req: Request, res: Response): void {
  res.json({ user: getAuthUser(req) });
}

/** JWT sans état : rien à révoquer côté serveur, le client supprime simplement son token. */
export function logout(_req: Request, res: Response): void {
  res.status(204).end();
}
