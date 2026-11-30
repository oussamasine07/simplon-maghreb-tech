import type { Request, Response } from 'express';

/** STUB – à implémenter par le candidat (voir le brief du test). */
export function ask(_req: Request, res: Response): void {
  res.status(501).json({ message: 'Non implémenté – tâche du candidat (RAG)' });
}
