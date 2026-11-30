import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    // Une base MongoDB en mémoire par fichier de test : on les exécute l'un après l'autre.
    fileParallelism: false,
    // Le premier lancement télécharge le binaire MongoDB utilisé par mongodb-memory-server.
    hookTimeout: 120_000,
    testTimeout: 20_000,
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://non-utilise-en-test',
      JWT_SECRET: 'secret-de-test',
      JWT_EXPIRES_IN: '1h',
    },
  },
});
