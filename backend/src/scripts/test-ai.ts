
import { env } from "../config/env.js";
import { aiService } from "./ai/ai.service.js";
import { GoogleProvider } from "./ai/google.provider.js";


async function main() {
  const provider = new GoogleProvider();

  // Test text generation
  // const result = await provider.generateText({
  //   system: 'You are a programming instructor.',
  //   prompt: 'Explain React in one sentence.',
  // });

  // implement the service layer
  const result = await aiService.generateText({
    prompt: 'Explain React in one sentence.',
  });


  console.log('Generation:', result);

  const text = "React is javascript library"

  // Test single embedding
  // const embedding = await provider.embed(
  //   'React is a JavaScript library.'
  // );

  const embedding = await aiService.embed( text )

  console.log('Dimensions:', embedding.length);
  console.log('First values:', embedding.slice(0, 5));

  // Test multiple embeddings
  // const embeddings = await provider.embedMany([
  //   'React is a JavaScript library.',
  //   'MongoDB is a NoSQL database.',
  //   'Express is a backend framework.',
  // ]);

  const embeddings = await aiService.embedMany([
    'React is a JavaScript library.',
    'MongoDB is a NoSQL database.',
    'Express is a backend framework.',
  ])

  console.log('Number of vectors:', embeddings.length);
  console.log(
    'Vector dimensions:',
    embeddings.map(vector => vector.length)
  );

  if (env.AI_PROVIDER === 'mock') {
    const secondEmbedding = await aiService.embed(text);

    console.log(
      'Deterministic:',
      JSON.stringify(embedding) ===
        JSON.stringify(secondEmbedding)
    );
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});