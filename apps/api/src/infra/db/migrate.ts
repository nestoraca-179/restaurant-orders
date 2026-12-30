import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createDatabase } from './index.ts';

export async function migrateDatabase(connectionString: string | undefined, migrationsFolder: string) {
  const database = createDatabase(connectionString);
  try {
    const client = await database.db.$client.connect();
    try {
      await client.query('SELECT pg_advisory_lock(1381190724, 1296652116)');
      try {
        await migrate(drizzle(client), { migrationsFolder });
      } finally {
        await client.query('SELECT pg_advisory_unlock(1381190724, 1296652116)');
      }
    } finally {
      client.release(true);
    }
  } finally {
    await database.close();
  }
}
