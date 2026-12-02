

import { createGoogleGenerativeAI } from "@ai-sdk/google"
import type {
    GenerateParams,
    GenerateTextResult,
    AIProvider
} from "./ai.types.js"
import { env } from "../../config/env.js"
import { embed, embedMany, generateText } from "ai";


export class GoogleProvider implements AIProvider {

    private readonly google = createGoogleGenerativeAI({
        apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY
    })

    async generateText(params: GenerateParams): Promise<GenerateTextResult> {

         const result = await generateText({
            model: this.google(env.AI_GENERATION_MODEL),
            prompt: params.prompt,
            system: params.system,
            maxRetries: 2,
        });

        return {
            text: result.text,
            model: env.AI_GENERATION_MODEL,
        };
        
    }

    async embed(value: string): Promise<number[]> {
        const result = await embed({
            model: this.google.embedding(env.AI_EMBEDDING_MODEL),
            value,
        });

        return result.embedding;
    }

    async embedMany(values: string[]): Promise<number[][]> {
        const result = await embedMany({
            model: this.google.embedding(env.AI_EMBEDDING_MODEL),
            values,
        });

        return result.embeddings;
    }
}