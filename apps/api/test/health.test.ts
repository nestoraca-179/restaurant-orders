import { createConnection, createServer, type Socket } from 'node:net';
import { PassThrough } from 'node:stream';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import pg from 'pg';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createDatabase } from '../src/infra/db/index.ts';

let postgres: StartedPostgreSqlContainer;

beforeAll(async () => {
  postgres = await new PostgreSqlContainer('postgres:18').start();
}, 120_000);

afterAll(async () => {
  if (postgres) await postgres.stop();
});

test('live remains available when PostgreSQL is unavailable', async () => {
  const app = buildApp();
  try {
    const res = await app.inject({ url: '/api/health/live' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok' });
  } finally {
    await app.close();
  }
});

test('readiness detects real PostgreSQL outage and recovery', async () => {
  const admin = new pg.Client({ connectionString: postgres.getConnectionUri() });
  await admin.connect();
  const dbName = postgres.getDatabase();
  const url = new URL(postgres.getConnectionUri());
  url.username = 'health_user';
  url.password = 'health-test-password';
  await admin.query("CREATE ROLE health_user LOGIN PASSWORD 'health-test-password'");
  await admin.query(`REVOKE CONNECT ON DATABASE "${dbName}" FROM PUBLIC`);
  await admin.query(`GRANT CONNECT ON DATABASE "${dbName}" TO health_user`);
  const database = createDatabase(url.toString());
  const app = buildApp({ database });
  try {
    const ready = await app.inject({ url: '/api/health/ready' });
    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toEqual({ status: 'ok' });
    await admin.query(`REVOKE CONNECT ON DATABASE "${dbName}" FROM health_user`);
    await expect(
      database.db.$client.query('SELECT pg_terminate_backend(pg_backend_pid())'),
    ).rejects.toThrow();
    const unavailable = await app.inject({ url: '/api/health/ready' });
    expect(unavailable.statusCode).toBe(503);
    expect(unavailable.json()).toEqual({ status: 'unavailable' });
    expect((await app.inject({ url: '/api/health/live' })).statusCode).toBe(200);
    await admin.query(`GRANT CONNECT ON DATABASE "${dbName}" TO health_user`);
    const recovered = await app.inject({ url: '/api/health/ready' });
    expect(recovered.statusCode).toBe(200);
    expect(recovered.json()).toEqual({ status: 'ok' });
  } finally {
    await app.close();
    await admin.end();
  }
});

test('readiness times out when the pool is exhausted and releases pending waiters', async () => {
  const database = createDatabase(postgres.getConnectionUri());
  const app = buildApp({ database });
  const clients = await Promise.all(Array.from({ length: 10 }, () => database.db.$client.connect()));
  try {
    const start = performance.now();
    const response = await app.inject({ url: '/api/health/ready' });
    expect(response.statusCode).toBe(503);
    expect(performance.now() - start).toBeLessThan(2200);
    for (const client of clients) client.release();
    clients.length = 0;
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(database.db.$client.waitingCount).toBe(0);
    expect((await app.inject({ url: '/api/health/ready' })).statusCode).toBe(200);
  } finally {
    for (const client of clients) client.release();
    await app.close();
  }
}, 10_000);

test('readiness closes a stalled PostgreSQL connection after two seconds and recovers', async () => {
  const upstreams = new Set<Socket>();
  const incomingSockets = new Set<Socket>();
  const proxy = createServer((incoming) => {
    incomingSockets.add(incoming);
    const upstream = createConnection({ host: postgres.getHost(), port: postgres.getPort() });
    upstreams.add(upstream);
    upstream.on('close', () => upstreams.delete(upstream));
    upstream.on('error', () => incoming.destroy());
    incoming.on('error', () => upstream.destroy());
    incoming.on('close', () => {
      incomingSockets.delete(incoming);
      upstream.destroy();
    });
    incoming.pipe(upstream).pipe(incoming);
  });
  await new Promise<void>((resolve) => proxy.listen(0, '127.0.0.1', resolve));
  const address = proxy.address();
  if (!address || typeof address === 'string') throw new Error('Proxy did not bind to a TCP port');
  const url = new URL(postgres.getConnectionUri());
  url.hostname = '127.0.0.1';
  url.port = String(address.port);
  const database = createDatabase(url.toString());
  const app = buildApp({ database });
  try {
    expect((await app.inject({ url: '/api/health/ready' })).statusCode).toBe(200);
    for (const upstream of upstreams) upstream.pause();
    const start = performance.now();
    expect((await app.inject({ url: '/api/health/ready' })).statusCode).toBe(503);
    expect(performance.now() - start).toBeLessThan(2200);
    expect(database.db.$client.totalCount).toBe(0);
    expect((await app.inject({ url: '/api/health/ready' })).statusCode).toBe(200);
  } finally {
    await app.close();
    for (const incoming of incomingSockets) incoming.destroy();
    for (const upstream of upstreams) upstream.destroy();
    await new Promise<void>((resolve, reject) => proxy.close((error) => (error ? reject(error) : resolve())));
  }
}, 10_000);

test('readiness returns unavailable for a refused PostgreSQL connection', async () => {
  const listener = createServer();
  await new Promise<void>((resolve) => listener.listen(0, '127.0.0.1', resolve));
  const address = listener.address();
  if (!address || typeof address === 'string') throw new Error('Listener did not bind to a TCP port');
  await new Promise<void>((resolve, reject) =>
    listener.close((error) => (error ? reject(error) : resolve())),
  );
  const url = new URL(postgres.getConnectionUri());
  url.hostname = '127.0.0.1';
  url.port = String(address.port);
  const app = buildApp({ database: createDatabase(url.toString()) });
  try {
    const response = await app.inject({ url: '/api/health/ready' });
    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({ status: 'unavailable' });
  } finally {
    await app.close();
  }
});

test('structured logs omit query strings, tokens, cookies and database credentials', async () => {
  let logs = '';
  const stream = new PassThrough();
  stream.on('data', (chunk: Buffer) => {
    logs += chunk.toString();
  });
  const url = new URL(postgres.getConnectionUri());
  url.password = 'database-password-secret';
  const database = createDatabase(url.toString());
  const app = buildApp({ logger: true, loggerStream: stream, database });
  try {
    for (const path of ['/api/health/ready', '/not-found']) {
      await app.inject({
        url: `${path}?token=query-secret`,
        headers: { authorization: 'Bearer authorization-secret', cookie: 'session=cookie-secret' },
      });
    }
    expect(logs).toContain('incoming request');
    expect(logs).toContain('database');
    for (const secret of [
      'query-secret',
      'authorization-secret',
      'cookie-secret',
      'database-password-secret',
      url.toString(),
    ]) {
      expect(logs).not.toContain(secret);
    }
    for (const line of logs.trim().split('\n')) expect(() => JSON.parse(line)).not.toThrow();
  } finally {
    await app.close();
    stream.end();
  }
});
