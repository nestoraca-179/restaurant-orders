import { fileURLToPath } from 'node:url';
import { migrateDatabase } from './infra/db/migrate.ts';

try {
  await migrateDatabase(process.env.DATABASE_URL, fileURLToPath(new URL('../drizzle', import.meta.url)));
  console.log('Migraciones aplicadas.');
} catch {
  console.error(
    'Error al aplicar migraciones. Verifique la configuración y los permisos de la base de datos.',
  );
  process.exitCode = 1;
}
