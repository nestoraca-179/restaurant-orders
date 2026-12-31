# Tasks

## 1. Conexión y ciclo de vida

- [x] 1.1 Agregar `pg`, Drizzle, herramientas y tipos indicados en el diseño; comprobar instalación con el lockfile y `npm run typecheck`.
- [x] 1.2 Implementar configuración e infraestructura de pool y Drizzle, inyectarla en Fastify y cerrar conexiones al terminar; probar configuración válida, ausente e inválida, consulta real y cierre.
- [x] 1.3 Documentar requisitos de Docker, `DATABASE_URL` y arranque local; verificar los comandos documentados contra PostgreSQL local.

## 2. Migraciones

- [x] 2.1 Configurar Drizzle y versionar una migración inicial sin tablas de negocio; implementar el comando y verificar que se aplica a una base PostgreSQL 18 aislada.
- [x] 2.2 Probar primera aplicación, registro, orden y reejecución sin pérdida de datos; verificar que SQL inválido y permisos insuficientes producen error sin registrar la migración fallida.
- [x] 2.3 Documentar comandos de generación y aplicación, compatibilidad hacia atrás y recuperación ante fallos; verificar la ejecución local de los comandos.

## 3. Salud y registros

- [x] 3.1 Definir contratos Zod y `health/ready`, conservando `health/live`; probar respuestas públicas 200 y 503, JSON exacto y ausencia de detalles internos.
- [x] 3.2 Implementar límite total de dos segundos y limpieza de recursos de la comprobación; probar timeout, conexión denegada, fallo y recuperación, y comprobar que `live` permanece independiente de la base.
- [x] 3.3 Mantener registros JSON y proteger autorización, cookies, tokens, contraseñas y URL de conexión; probar los logs reales y las respuestas con datos sensibles y fallos representativos.

## 4. Integración

- [x] 4.1 Integrar PostgreSQL 18 efímero mediante Testcontainers en Vitest sin modificar la base local; verificar que los escenarios de ambas capacidades se ejecutan y que la falta de Docker falla explícitamente.
- [x] 4.2 Verificar Docker y la ejecución de integración en CI; ejecutar `npm run verify` y confirmar lint, tipos, pruebas, build y trazabilidad. Evidencia: [CI del PR #1, intento 2](https://github.com/nestoraca-179/restaurant-orders/actions/runs/52813881316/job/163487896442), exitoso para `bd287a1ea46aaaa0ea77bf1bb05fc5a5b3ac8307`.

## Workflow follow-up

- Revisar el cambio y archivar la especificación cuando se cumplan los requisitos del proyecto.
