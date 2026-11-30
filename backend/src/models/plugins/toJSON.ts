import type { Schema } from 'mongoose';

/**
 * Sérialisation JSON homogène : expose `id` (string) à la place de `_id`,
 * retire `__v` et les champs sensibles listés dans `hidden`.
 */
export function toJSONPlugin(schema: Schema, options: { hidden?: string[] } = {}): void {
  const hidden = options.hidden ?? [];

  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: Record<string, unknown>) => {
      delete ret._id;
      for (const field of hidden) delete ret[field];
      return ret;
    },
  });
}
