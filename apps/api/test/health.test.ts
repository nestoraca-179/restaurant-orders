import { expect, test } from 'vitest';
import { buildApp } from '../src/app.ts';

test('health responde ok', async () => {
  const app = buildApp();
  const res = await app.inject({ url: '/api/health/live' });
  expect(res.statusCode).toBe(200);
  expect(res.json()).toEqual({ status: 'ok' });
  await app.close();
});
