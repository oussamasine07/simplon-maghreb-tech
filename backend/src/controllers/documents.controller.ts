import type { Request, Response } from 'express';
import { getAuthUser } from '../middlewares/auth.js';
import { DocumentModel } from '../models/Document.js';
import { HttpError } from '../utils/httpError.js';
import { escapeRegex, paginate } from '../utils/pagination.js';
import { listDocumentsQuerySchema, type DocumentInput } from '../validators/document.schema.js';

type IdParams = { id: string };

const AUTHOR_FIELDS = 'name email';

async function findDocumentOr404(id: string) {
  const document = await DocumentModel.findById(id);
  if (!document) throw new HttpError(404, 'Document introuvable.');
  return document;
}

async function findOwnedDocument(req: Request<IdParams>) {
  const document = await findDocumentOr404(req.params.id);
  if (!document.createdBy.equals(getAuthUser(req)._id)) {
    throw new HttpError(403, "Seul l'auteur du document peut effectuer cette action.");
  }
  return document;
}

export async function listDocuments(req: Request, res: Response): Promise<void> {
  const { page, perPage, type, q } = listDocumentsQuerySchema.parse(req.query);

  const filter = {
    ...(type && { type }),
    ...(q && { title: { $regex: escapeRegex(q), $options: 'i' } }),
  };

  const [documents, total] = await Promise.all([
    DocumentModel.find(filter)
      .select('-content')
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .populate('createdBy', AUTHOR_FIELDS),
    DocumentModel.countDocuments(filter),
  ]);

  res.json(paginate(documents, total, page, perPage));
}

export async function getDocument(req: Request<IdParams>, res: Response): Promise<void> {
  const document = await findDocumentOr404(req.params.id);
  res.json(await document.populate('createdBy', AUTHOR_FIELDS));
}

export async function createDocument(req: Request<object, unknown, DocumentInput>, res: Response): Promise<void> {
  const document = await DocumentModel.create({ ...req.body, createdBy: getAuthUser(req)._id });
  res.status(201).json(await document.populate('createdBy', AUTHOR_FIELDS));
}

export async function updateDocument(req: Request<IdParams, unknown, DocumentInput>, res: Response): Promise<void> {
  const document = await findOwnedDocument(req);
  document.set(req.body);
  await document.save();
  res.json(await document.populate('createdBy', AUTHOR_FIELDS));
}

export async function deleteDocument(req: Request<IdParams>, res: Response): Promise<void> {
  const document = await findOwnedDocument(req);
  await document.deleteOne();
  res.status(204).end();
}

/** STUB – à implémenter par le candidat (voir le brief du test). */
export function indexDocument(_req: Request<IdParams>, res: Response): void {
  res.status(501).json({ message: 'Non implémenté – tâche du candidat (indexation)' });
}
