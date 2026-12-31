import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createDatabase } from '../src/infra/db/index.ts';

let postgres: StartedPostgreSqlContainer;

beforeAll(async () => {
  postgres = await new PostgreSqlContainer('postgres:18').start();
}, 120_000);

afterAll(async () => {
  await postgres?.stop();
});

test('database rejects missing or invalid configuration without exposing credentials', () => {
  for (const value of [undefined, '', 'not-a-url-with-secret', 'https://user:secret@example.com/db']) {
    expect(() => createDatabase(value)).toThrow('Invalid DATABASE_URL');
    try {
      createDatabase(value);
    } catch (error) {
      expect(String(error)).not.toContain('secret');
    }
  }
});

test('database connects to PostgreSQL and closes when Fastify closes', async () => {
  const database = createDatabase(postgres.getConnectionUri());
  const app = buildApp({ database });
  try {
    const result = await database.db.execute(sql`select 1 as value`);
    expect(result.rows).toEqual([{ value: 1 }]);
  } finally {
    await app.close();
  }
  await expect(database.db.execute(sql`select 1`)).rejects.toThrow();
});
