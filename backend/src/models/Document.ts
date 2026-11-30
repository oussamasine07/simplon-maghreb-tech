import { Schema, model, type InferSchemaType } from 'mongoose';
import { toJSONPlugin } from './plugins/toJSON.js';

export const DOCUMENT_TYPES = ['referentiel', 'fiche_sprint', 'brief', 'guide', 'autre'] as const;
export const INDEX_STATUSES = ['not_indexed', 'pending', 'indexed', 'failed'] as const;

const documentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    type: { type: String, enum: DOCUMENT_TYPES, required: true },
    source: { type: String, default: null },
    content: { type: String, required: true },
    indexStatus: { type: String, enum: INDEX_STATUSES, default: 'not_indexed', required: true },
    indexedAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

documentSchema.index({ type: 1, createdAt: -1 });

documentSchema.plugin(toJSONPlugin);

export type IDocument = InferSchemaType<typeof documentSchema>;

// Nommé `DocumentModel` pour éviter la confusion avec le type `Document` de Mongoose.
export const DocumentModel = model('Document', documentSchema);
