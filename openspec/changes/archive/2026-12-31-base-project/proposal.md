# Proposal

## Why

La API todavía no utiliza PostgreSQL y el comando de migración es un marcador sin funcionalidad. Hace falta una base verificable para persistir datos, detectar indisponibilidad de la base y diagnosticar fallos antes de incorporar funcionalidades de negocio.

## What Changes

- Conectar la API a PostgreSQL 18 mediante Drizzle y establecer un flujo reproducible de migraciones SQL versionadas.
- Incorporar `GET /api/health/ready` para comprobar la disponibilidad real de la base, sin cambiar el comportamiento de `/api/health/live`.
- Ejecutar pruebas de integración contra PostgreSQL real, incluidas migraciones, disponibilidad y recuperación.
- Mantener logs técnicos estructurados y evitar la exposición de credenciales, cookies y datos sensibles.
- Documentar la configuración y ejecución local, incluidas las pruebas.
- Excluir el despliegue al VPS, HTTPS, infraestructura de producción y servicios externos de observabilidad de este cambio.

## Capabilities

### New Capabilities

- `database-lifecycle`: conexión a PostgreSQL y aplicación segura y repetible de migraciones versionadas.
- `service-operability`: comprobaciones de vida y disponibilidad, y registros técnicos estructurados sin secretos.

### Modified Capabilities

Ninguna: no hay especificaciones principales existentes.

## Impact

- `apps/api`: conexión, ciclo de vida de recursos, migraciones, endpoint y pruebas.
- `packages/shared`: contratos Zod para las respuestas nuevas.
- Dependencias de PostgreSQL, Drizzle y pruebas de integración; configuración y comandos del monorepositorio.
- Documentación de desarrollo local y ejecución de pruebas. No se crean tablas de negocio ni se implementan auditoría RN-48, métricas o trazas.
