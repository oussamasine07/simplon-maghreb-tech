import type { Request, Response } from 'express';
import { getAuthUser } from '../middlewares/auth.js';
import { Brief } from '../models/Brief.js';
import { Competence } from '../models/Competence.js';
import { HttpError, ValidationError, type ValidationErrors } from '../utils/httpError.js';
import { paginate } from '../utils/pagination.js';
import { listBriefsQuerySchema, type BriefInput } from '../validators/brief.schema.js';

type IdParams = { id: string };

const AUTHOR_FIELDS = 'name email';

async function findBriefOr404(id: string) {
  const brief = await Brief.findById(id);
  if (!brief) throw new HttpError(404, 'Brief introuvable.');
  return brief;
}

async function findOwnedBrief(req: Request<IdParams>) {
  const brief = await findBriefOr404(req.params.id);
  if (!brief.createdBy.equals(getAuthUser(req)._id)) {
    throw new HttpError(403, "Seul l'auteur du brief peut effectuer cette action.");
  }
  return brief;
}

/** Chaque code de compétence doit exister dans le référentiel, sinon 422. */
async function assertCompetencesExist(competences: BriefInput['competences']): Promise<void> {
  const codes = [...new Set(competences.map((competence) => competence.code))];
  const known = new Set<string>(await Competence.distinct('code', { code: { $in: codes } }));

  const errors: ValidationErrors = {};
  competences.forEach(({ code }, index) => {
    if (!known.has(code)) {
      errors[`competences.${index}.code`] = [`La compétence « ${code} » n'existe pas dans le référentiel.`];
    }
  });

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
}

export async function listBriefs(req: Request, res: Response): Promise<void> {
  const { page, perPage, status, origin } = listBriefsQuerySchema.parse(req.query);

  const filter = {
    ...(status && { status }),
    ...(origin && { origin }),
  };

  const [briefs, total] = await Promise.all([
    Brief.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .populate('createdBy', AUTHOR_FIELDS),
    Brief.countDocuments(filter),
  ]);

  res.json(paginate(briefs, total, page, perPage));
}

export async function getBrief(req: Request<IdParams>, res: Response): Promise<void> {
  const brief = await findBriefOr404(req.params.id);
  res.json(await brief.populate('createdBy', AUTHOR_FIELDS));
}

export async function createBrief(req: Request<object, unknown, BriefInput>, res: Response): Promise<void> {
  await assertCompetencesExist(req.body.competences);

  const brief = await Brief.create({
    ...req.body,
    status: 'draft',
    origin: 'human',
    sources: [],
    createdBy: getAuthUser(req)._id,
  });

  res.status(201).json(await brief.populate('createdBy', AUTHOR_FIELDS));
}

export async function updateBrief(req: Request<IdParams, unknown, BriefInput>, res: Response): Promise<void> {
  const brief = await findOwnedBrief(req);
  await assertCompetencesExist(req.body.competences);

  brief.set(req.body);
  await brief.save();
  res.json(await brief.populate('createdBy', AUTHOR_FIELDS));
}

export async function validateBrief(req: Request<IdParams>, res: Response): Promise<void> {
  const brief = await findBriefOr404(req.params.id);
  brief.status = 'validated';
  await brief.save();
  res.json(await brief.populate('createdBy', AUTHOR_FIELDS));
}

export async function deleteBrief(req: Request<IdParams>, res: Response): Promise<void> {
  const brief = await findOwnedBrief(req);
  await brief.deleteOne();
  res.status(204).end();
}

/** STUB – à implémenter par le candidat (voir le brief du test). */
export function generateBrief(_req: Request, res: Response): void {
  res.status(501).json({ message: 'Non implémenté – tâche du candidat (génération de brief)' });
}
