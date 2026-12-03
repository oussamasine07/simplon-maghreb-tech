import { env } from "../../config/env.js";
import { AIProvider } from "./ai.types.js";
import { GoogleProvider } from "./google.provider.js";
import { MockProvider } from "./mock.provider.js";


export const aiService: AIProvider = env.AI_PROVIDER == "google"
    ? new GoogleProvider()
    : new MockProvider();