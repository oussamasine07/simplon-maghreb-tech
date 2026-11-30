import { Schema, model, type InferSchemaType } from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';

export const BRIEF_MODES = ['individuel', 'groupe'] as const;
export const BRIEF_STATUSES = ['draft', 'validated'] as const;
export const BRIEF_ORIGINS = ['human', 'ai'] as const;
export const COMPETENCE_LEVELS = ['N1', 'N2', 'N3'] as const;

const briefSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    context: { type: String, required: true },
    userStories: { type: [String], default: [] },
    modalites: {
      type: new Schema(
        {
          mode: { type: String, enum: BRIEF_MODES, required: true },
          dureeJours: { type: Number, required: true, min: 1 },
        },
        { _id: false },
      ),
      required: true,
    },
    livrables: { type: [String], default: [] },
    criteresPerformance: { type: [String], default: [] },
    modalitesEvaluation: { type: String, required: true },
    competences: {
      type: [
        new Schema(
          {
            code: { type: String, required: true },
            niveau: { type: String, enum: COMPETENCE_LEVELS, required: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    status: { type: String, enum: BRIEF_STATUSES, default: 'draft', required: true },
    origin: { type: String, enum: BRIEF_ORIGINS, default: 'human', required: true },
    // Vide pour un brief rédigé à la main.
    sources: { type: [Schema.Types.Mixed], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

briefSchema.index({ status: 1, origin: 1, createdAt: -1 });

briefSchema.plugin(toJSONPlugin);

export type IBrief = InferSchemaType<typeof briefSchema>;

export const Brief = model('Brief', briefSchema);
