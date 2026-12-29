# DevOps por fase

**Estado:** ✅ incluido en el kit · 🔜 se implementa en el cambio indicado · 👤 lo configuras tú.

| Fase | Qué se hace | Estado |
|---|---|---|
| Plan | Cambios OpenSpec en `docs/04-change-plan.md`; issues de GitHub para bugs | ✅ / 👤 |
| Code | Ramas cortas, PR, `AGENTS.md`, Biome, `.gitattributes` | ✅; proteger `main` 👤 |
| Build | `npm ci`, `vite build`, imagen Docker | ✅ |
| Test | Unidad y trazabilidad ✅; integración con PostgreSQL 🔜 base-project; e2e Playwright 🔜 orders | Parcial |
| Release | Tag `v*`; imagen en GHCR identificada por commit | ✅ workflow |
| Deploy | SSH al VPS: respaldo, migración, arranque. Caddy con HTTPS | ✅ archivos, sin probar; VPS, dominio y secretos 👤 |
| Operate | `.env` en servidor; respaldo diario fuera del VPS y restauración probada; actualizaciones del sistema | 🔜 base-project / 👤 |
| Monitor | Logs JSON ✅; `health/live` ✅; `health/ready`, métricas y trazas OpenTelemetry a Grafana Cloud 🔜 base-project; chequeo externo y alertas 👤 | Parcial |

## Detalle
- **CI** (`ci.yml`): en cada PR y en `main`, `npm ci` + `npm run verify`.
- **CD** (`deploy.yml`): manual o por tag. **Rollback:** ejecutar el workflow sobre el tag anterior; las migraciones deben ser compatibles hacia atrás.
- **Entornos:** local y demo. Sin staging.
- **IaC:** `compose.yaml` y `Caddyfile` versionados. Terraform no se justifica con un servidor.
- **Logs** (técnicos): Pino, sin cookies ni credenciales. **Auditoría** (RN-48): tabla propia de solo inserción.
- **Métricas:** latencia y errores, pedidos por estado, tiempo de confirmación y preparación, conexiones activas, reportes fallidos.
- **Alertas:** caída, errores 5xx sostenidos, reporte no enviado, disco > 80 %.
- **Seguridad:** Dependabot y escaneo de secretos en GitHub 👤; límite de peticiones y autorización 🔜.

**GitHub Environment `demo`:** `SSH_KEY`, `KNOWN_HOSTS`, `SSH_TARGET`. En el VPS: `app/.env` con `DB_PASSWORD` y `DOMAIN`, y `docker login ghcr.io`.
