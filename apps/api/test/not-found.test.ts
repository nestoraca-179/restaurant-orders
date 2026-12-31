import { expect, test } from 'vitest';
import { buildApp } from '../src/app.ts';

test('404 responses do not reflect paths, query strings or tokens', async () => {
  const app = buildApp();
  try {
    const response = await app.inject({
      url: '/missing/path-secret?token=query-secret&other=value',
      headers: { authorization: 'Bearer header-secret' },
    });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({
      message: 'Route not found',
      error: 'Not Found',
      statusCode: 404,
    });
    expect(response.body).not.toContain('path-secret');
    expect(response.body).not.toContain('query-secret');
    expect(response.body).not.toContain('header-secret');
  } finally {
    await app.close();
  }
});
