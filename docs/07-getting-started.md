# Arranque en VS Code

## Instalar
Node 24 LTS (mínimo 22.20), Git, Docker Desktop, VS Code y una suscripción de GitHub Copilot.

## Preparar
Descomprime el kit en una carpeta vacía, ábrela en VS Code, acepta confiar en ella y las extensiones recomendadas. En la terminal:

```
git init
npm ci
npm run verify
git add .
git commit -m "chore: initial kit"
npm install -g @fission-ai/openspec@2.4.2
openspec init --tools github-copilot
```

`openspec init` instala sus skills en `~/.agents/skills` (tu usuario, no el repo). Conserva `openspec/config.yaml`. Reinicia VS Code.

## Ejecutar
- Inicia Docker Desktop y ejecuta `docker compose -f deploy/compose.dev.yaml up -d`.
- En PowerShell configura la conexión local de desarrollo con `$env:DATABASE_URL = 'postgresql://app:dev_only@localhost:5432/app'`. Usa credenciales diferentes fuera de este entorno.
- Ejecuta `npm run db:migrate -w @app/api` antes de iniciar la API. Las migraciones no se ejecutan automáticamente.
- Ejecuta `npm run dev:api` en esa terminal y `npm run dev:web` en otra. Para usar **F5** con la configuración **Full stack**, inicia VS Code desde una terminal donde `DATABASE_URL` ya esté configurada.
- Abre http://localhost:5173: debe mostrar `API: ok`.
- `npm run verify` incluye pruebas de integración con PostgreSQL 18 efímero mediante Testcontainers: Docker debe estar disponible y poder obtener la imagen.

## Migraciones

- Tras actualizar el esquema Drizzle, genera SQL con `npm run db:generate -w @app/api` y revisa los archivos generados antes de aplicarlos.
- Aplica las migraciones pendientes con `npm run db:migrate -w @app/api`. El proceso utiliza un advisory lock para serializar ejecuciones concurrentes.
- Mantén las migraciones compatibles con versiones anteriores. Si una falla, corrige el problema y vuelve a ejecutar el comando; no borres el historial ni los datos.

## Primer cambio
1. En Copilot Chat (modo Copilot), elige el agente **spec-writer** y escribe `/openspec-propose base-project según docs/04-change-plan.md`.
2. Revisa los archivos en `openspec/changes/base-project/`.
3. Crea la rama: `git switch -c feat/base-project`.
4. Agente **backend**: `/openspec-apply-change base-project`. Luego **frontend** si hay pantallas.
5. Agente **reviewer**: "revisa el cambio".
6. `/openspec-archive-change base-project`, commit y PR.
