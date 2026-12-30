import { existsSync } from 'node:fs';
import type { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { healthSchema, unavailableHealthSchema } from '@app/shared';
import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyRequest } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from 'fastify-type-provider-zod';
import type { Database } from './infra/db/index.ts';

export function buildApp(options: { logger?: boolean; loggerStream?: Writable; database?: Database } = {}) {
  const app = Fastify({
    logger: options.logger
      ? {
          stream: options.loggerStream,
          redact: ['req.headers.authorization', 'req.headers.cookie'],
          serializers: {
            req: (request: FastifyRequest) => ({
              method: request.method,
              route: request.routeOptions.url,
            }),
          },
        }
      : false,
  }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  if (options.database) {
    const database = options.database;
    app.addHook('onClose', async () => database.close());
  }

  app.get('/api/health/live', { schema: { response: { 200: healthSchema } } }, async () => ({
    status: 'ok' as const,
  }));

  app.get(
    '/api/health/ready',
    { schema: { response: { 200: healthSchema, 503: unavailableHealthSchema } } },
    async (_request, reply) => {
      try {
        if (!options.database) throw new Error('Database is not configured');
        await options.database.checkReady();
        return { status: 'ok' as const };
      } catch {
        app.log.error('database readiness check failed');
        return reply.code(503).send({ status: 'unavailable' as const });
      }
    },
  );

  app.setNotFoundHandler((request, reply) =>
    reply.code(404).send({
      message: `Route ${request.method}:${request.url} not found`,
      error: 'Not Found',
      statusCode: 404,
    }),
  );

  const webDist = fileURLToPath(new URL('../../web/dist', import.meta.url));
  if (existsSync(webDist)) app.register(fastifyStatic, { root: webDist });
  return app;
}
