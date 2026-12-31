import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import pg from 'pg';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { migrateDatabase } from '../src/infra/db/migrate.ts';

const execFileAsync = promisify(execFile);
const migrateScript = fileURLToPath(new URL('../src/migrate.ts', import.meta.url));
let postgres: StartedPostgreSqlContainer;
let fixtureRoot: string;

beforeAll(async () => {
  postgres = await new PostgreSqlContainer('postgres:18').start();
  fixtureRoot = await mkdtemp(join(tmpdir(), 'restaurant-migrations-'));
}, 120_000);

afterAll(async () => {
  if (postgres) await postgres.stop();
  if (fixtureRoot) await rm(fixtureRoot, { recursive: true, force: true });
});

async function freshDatabase() {
  const admin = new pg.Client({ connectionString: postgres.getConnectionUri() });
  await admin.connect();
  const name = `test_${randomUUID().replaceAll('-', '')}`;
  try {
    await admin.query(`CREATE DATABASE "${name}"`);
  } finally {
    await admin.end();
  }
  const url = new URL(postgres.getConnectionUri());
  url.pathname = `/${name}`;
  return url.toString();
}

async function fixtures(statements: string[]) {
  const folder = await mkdtemp(join(fixtureRoot, 'fixture-'));
  await mkdir(join(folder, 'meta'));
  const entries = statements.map((_, idx) => ({
    idx,
    version: '7',
    when: 1700000000000 + idx,
    tag: `${idx.toString().padStart(4, '0')}_test`,
    breakpoints: true,
  }));
  await writeFile(
    join(folder, 'meta', '_journal.json'),
    JSON.stringify({ version: '7', dialect: 'postgresql', entries }),
  );
  await Promise.all(
    entries.map((entry, idx) => writeFile(join(folder, `${entry.tag}.sql`), statements[idx] ?? '')),
  );
  return folder;
}

async function runMigrationCommand(connectionString: string, folder: string) {
  const cliRoot = await mkdtemp(join(fileURLToPath(new URL('../', import.meta.url)), '.migration-cli-'));
  try {
    await mkdir(join(cliRoot, 'src', 'infra'), { recursive: true });
    await cp(migrateScript, join(cliRoot, 'src', 'migrate.ts'));
    await cp(
      fileURLToPath(new URL('../src/infra/db', import.meta.url)),
      join(cliRoot, 'src', 'infra', 'db'),
      {
        recursive: true,
      },
    );
    await cp(folder, join(cliRoot, 'drizzle'), { recursive: true });
    return await execFileAsync(process.execPath, [join(cliRoot, 'src', 'migrate.ts')], {
      env: { ...process.env, DATABASE_URL: connectionString },
    });
  } finally {
    await rm(cliRoot, { recursive: true, force: true });
  }
}

test('migration command applies and records the baseline in a fresh database', async () => {
  const connectionString = await freshDatabase();
  await execFileAsync(process.execPath, [migrateScript], {
    env: { ...process.env, DATABASE_URL: connectionString },
  });
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const result = await client.query('select count(*)::int as count from drizzle.__drizzle_migrations');
    expect(result.rows).toEqual([{ count: 1 }]);
  } finally {
    await client.end();
  }
});

test('migrations run in order, record history and preserve data on rerun', async () => {
  const url = await freshDatabase();
  const folder = await fixtures([
    'CREATE TABLE public.migration_test (value integer NOT NULL); INSERT INTO public.migration_test VALUES (1);',
    'INSERT INTO public.migration_test SELECT value + 1 FROM public.migration_test;',
  ]);
  await migrateDatabase(url, folder);
  await migrateDatabase(url, folder);
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    expect((await client.query('SELECT value FROM public.migration_test ORDER BY value')).rows).toEqual([
      { value: 1 },
      { value: 2 },
    ]);
    expect(
      (await client.query('SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations')).rows,
    ).toEqual([{ count: 2 }]);
  } finally {
    await client.end();
  }
});

test('invalid SQL rolls back without recording the failing migration', async () => {
  const url = await freshDatabase();
  const folder = await fixtures(['THIS IS INVALID SQL;']);
  await expect(migrateDatabase(url, folder)).rejects.toThrow();
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    expect(
      (await client.query('SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations')).rows,
    ).toEqual([{ count: 0 }]);
  } finally {
    await client.end();
  }
});

test('migration command exits with an error for invalid SQL without recording it', async () => {
  const url = await freshDatabase();
  const folder = await fixtures(['THIS IS INVALID SQL;']);
  await expect(runMigrationCommand(url, folder)).rejects.toMatchObject({
    code: 1,
    stdout: '',
    stderr: expect.stringContaining('Error al aplicar migraciones.'),
  });

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    expect(
      (await client.query('SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations')).rows,
    ).toEqual([{ count: 0 }]);
  } finally {
    await client.end();
  }
});

test('insufficient privileges fail without recording the migration', async () => {
  const url = await freshDatabase();
  const baseline = 'SELECT 1;';
  const deniedSql = 'CREATE TABLE public.permission_test (id integer);';
  await migrateDatabase(url, await fixtures([baseline]));
  const folder = await fixtures([baseline, deniedSql]);
  const admin = new pg.Client({ connectionString: url });
  await admin.connect();
  try {
    await admin.query("CREATE ROLE migration_limited LOGIN PASSWORD 'test-only-password'");
    await admin.query(`GRANT CREATE ON DATABASE "${new URL(url).pathname.slice(1)}" TO migration_limited`);
    await admin.query('GRANT USAGE, CREATE ON SCHEMA drizzle TO migration_limited');
    await admin.query('GRANT SELECT, INSERT ON drizzle.__drizzle_migrations TO migration_limited');
    await admin.query('GRANT USAGE ON SEQUENCE drizzle.__drizzle_migrations_id_seq TO migration_limited');
    await admin.query('REVOKE CREATE ON SCHEMA public FROM PUBLIC');
    const restricted = new URL(url);
    restricted.username = 'migration_limited';
    restricted.password = 'test-only-password';
    const restrictedClient = new pg.Client({ connectionString: restricted.toString() });
    await restrictedClient.connect();
    try {
      const historyQuery = 'SELECT hash, created_at FROM drizzle.__drizzle_migrations ORDER BY id';
      const history = (await restrictedClient.query(historyQuery)).rows;
      expect(history).toHaveLength(1);
      await expect(migrateDatabase(restricted.toString(), folder)).rejects.toMatchObject({
        query: deniedSql,
        cause: { code: '42501', message: expect.stringContaining('permission denied for schema public') },
      });
      await expect(runMigrationCommand(restricted.toString(), folder)).rejects.toMatchObject({
        code: 1,
        stdout: '',
        stderr: expect.stringContaining('Error al aplicar migraciones.'),
      });
      expect((await restrictedClient.query(historyQuery)).rows).toEqual(history);
      expect((await admin.query("SELECT to_regclass('public.permission_test') AS name")).rows).toEqual([
        { name: null },
      ]);
    } finally {
      await restrictedClient.end();
    }
  } finally {
    await admin.end();
  }
});

test('concurrent migrators serialize and apply each migration once', async () => {
  const url = await freshDatabase();
  const folder = await fixtures([
    'SELECT pg_sleep(0.5); CREATE TABLE public.once_only (id integer); INSERT INTO public.once_only VALUES (1);',
  ]);
  await Promise.all([migrateDatabase(url, folder), migrateDatabase(url, folder)]);
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    expect((await client.query('SELECT count(*)::int AS count FROM public.once_only')).rows).toEqual([
      { count: 1 },
    ]);
    expect(
      (await client.query('SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations')).rows,
    ).toEqual([{ count: 1 }]);
  } finally {
    await client.end();
  }
});
