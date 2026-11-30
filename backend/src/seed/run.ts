import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { seedDatabase } from './seed.js';

async function main(): Promise<void> {
  await connectDatabase(env.MONGODB_URI);
  try {
    const result = await seedDatabase();
    console.log('Seed terminé :', result);
  } finally {
    await disconnectDatabase();
  }
}

main().catch((error: unknown) => {
  console.error('Échec du seed :', error);
  process.exitCode = 1;
});
