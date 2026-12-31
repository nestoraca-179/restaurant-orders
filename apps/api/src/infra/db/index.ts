import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

const readinessTimeoutMs = 2000;

export function createDatabase(connectionString: string | undefined) {
  let url: URL;
  try {
    url = new URL(connectionString ?? '');
  } catch {
    throw new Error('Invalid DATABASE_URL');
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname) {
    throw new Error('Invalid DATABASE_URL');
  }

  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: readinessTimeoutMs });
  pool.on('error', () => {
    console.error(JSON.stringify({ level: 'error', msg: 'database idle connection error' }));
  });
  return {
    db: drizzle(pool),
    close: () => pool.end(),
    async checkReady() {
      let client: pg.PoolClient | undefined;
      let timedOut = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const operation = pool.connect().then(async (acquired) => {
        if (timedOut) {
          acquired.release();
          return;
        }
        client = acquired;
        try {
          await acquired.query('SELECT 1');
        } finally {
          if (client === acquired) {
            client = undefined;
            acquired.release();
          }
        }
      });
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          if (client) {
            client.release(true);
            client = undefined;
          }
          reject(new Error('Database readiness timed out'));
        }, readinessTimeoutMs);
      });
      try {
        await Promise.race([operation, timeout]);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

export type Database = ReturnType<typeof createDatabase>;
