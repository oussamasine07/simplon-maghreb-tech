

import { createHash } from 'crypto';
import { env } from '../../config/env.js';
import type {
  AIProvider,
  GenerateParams,
  GenerateTextResult,
} from './ai.types.js';

export class MockProvider implements AIProvider {

  async generateText(
    params: GenerateParams
  ): Promise<GenerateTextResult> {

    return {
      text: `Mock response for: ${params.prompt}`,
      model: 'mock-generation',
    };
  }

  async embed(value: string): Promise<number[]> {

    const vector = new Array<number>(
      env.AI_EMBEDDING_DIMENSIONS
    ).fill(0);

    const words = value.toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [];

    for (const word of words) {
      const hash = createHash('sha256')
        .update(word)
        .digest();

      const index = hash.readUInt32BE(0) % vector.length;

      vector[index] += 1;
    }

    const magnitude = Math.sqrt(
      vector.reduce((sum, n) => sum + n * n, 0)
    );

    if (magnitude === 0) {
      vector[0] = 1;
      return vector;
    }

    return vector.map(n => n / magnitude);
  }

  async embedMany(values: string[]): Promise<number[][]> {
    return Promise.all(
      values.map(value => this.embed(value))
    );
  }
}