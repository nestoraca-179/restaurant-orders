import { buildApp } from './app.ts';
import { createDatabase } from './infra/db/index.ts';

const database = createDatabase(process.env.DATABASE_URL);
const app = buildApp({ logger: true, database });
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => void app.close());
await app.listen({ port: Number(process.env.PORT ?? 3000), host: process.env.HOST ?? '127.0.0.1' });
