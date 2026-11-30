import { Schema, model, type InferSchemaType } from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';

export const COMPETENCE_TYPES = ['technique', 'transversale'] as const;

const competenceSchema = new Schema({
  code: { type: String, required: true, unique: true, trim: true },
  type: { type: String, enum: COMPETENCE_TYPES, required: true },
  libelle: { type: String, required: true, trim: true },
});

competenceSchema.plugin(toJSONPlugin);

export type ICompetence = InferSchemaType<typeof competenceSchema>;

export const Competence = model('Competence', competenceSchema);
