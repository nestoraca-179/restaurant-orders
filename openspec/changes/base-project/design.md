# Design

## Context

La API Fastify solo expone `health/live`; el comando `migrate.ts` es un marcador. Los contratos HTTP están en `packages/shared`, `verify` incluye Vitest y CI ejecuta `verify` en Ubuntu. El servicio local ya define PostgreSQL 18. Véase `proposal.md` para el alcance.

## Goals / Non-Goals

**Goals:**

- Aislar el acceso a la base y administrar explícitamente el cierre del pool.
- Probar el mismo mecanismo de migración que se usará desde el comando, sin depender de datos de negocio.
- Distinguir la vida del proceso de la disponibilidad de su dependencia.

**Non-Goals:**

- Modelos de negocio, RLS, auditoría de negocio, métricas y trazas.
- Despliegue al VPS, HTTPS, respaldos y configuración de servicios externos.

## Decisions

### Acceso y dependencias

Crear infraestructura de base bajo `apps/api/src/infra/db`, con un pool `pg` y Drizzle (`drizzle-orm`), configurado por `DATABASE_URL`. Validar formato y ausencia al arrancar sin registrar el valor. Inyectar la dependencia en la aplicación para probarla y cerrarla mediante el ciclo de vida de Fastify; el comando de migración crea y cierra su propia conexión incluso en caso de error.

Agregar `pg` y `drizzle-orm` como dependencias de ejecución, `drizzle-kit` y tipos de `pg` para desarrollo. Son necesarios respectivamente para el controlador PostgreSQL, acceso tipado, generación de migraciones y compilación estricta. Se descarta SQL directo como única capa por la decisión arquitectónica previa de usar Drizzle.

### Migraciones

Versionar SQL y metadatos de Drizzle en la API; `migrate.ts` ejecuta el migrador sobre `DATABASE_URL`, informa fallos sin secretos y termina con código distinto de cero. Agregar una migración inicial deliberadamente sin tablas de negocio para comprobar el circuito; el registro de migraciones pertenece a Drizzle. Documentar la generación de migraciones posteriores, su ejecución explícita y la necesidad de compatibilidad hacia atrás. La API no ejecuta migraciones automáticamente al arrancar: separar ambas operaciones hace visibles los fallos y evita carreras entre instancias.

Las pruebas usan una base aislada para comprobar primera aplicación, reejecución y preservación de datos; usan migraciones de prueba separadas para fallos SQL y de permisos. Nunca destruyen la base local del desarrollador.

### Endpoints y contratos

- `GET /api/health/live`: conservar 200 `{"status":"ok"}` sin consultar la base.
- `GET /api/health/ready`: consulta `SELECT 1` mediante el pool; 200 `{"status":"ok"}` si tiene éxito y 503 `{"status":"unavailable"}` ante error o timeout.
- Definir y utilizar esquemas Zod compartidos para ambas respuestas. Ambos endpoints son públicos y no revelan detalles internos.
- Acotar adquisición y consulta a un máximo total de 2 segundos, evitando que consultas abandonadas agoten el pool; verificar el límite con pruebas. La disponibilidad se vuelve a consultar en cada solicitud, sin caché.

Se descarta basar readiness solo en la existencia del pool, porque no confirma conectividad ni permisos efectivos.

### Logs

Conservar Pino de Fastify y su redacción de `authorization` y `cookie`; impedir también la inclusión de URLs de conexión, tokens y contraseñas en los logs de la nueva infraestructura. Registrar fallos con información clasificada y segura en lugar de serializar errores crudos que pudieran contener secretos. Probar la salida real con valores sensibles representativos. No registrar cuerpos ni cabeceras completas por defecto.

### Integración y eventos

Usar `@testcontainers/postgresql` para instancias PostgreSQL 18 efímeras y aisladas; justificar la dependencia porque ejercita migraciones, permisos y recuperación contra PostgreSQL real sin reutilizar la base local. Las pruebas forman parte de `npm run verify`, requieren Docker y fallan explícitamente si no está disponible. Ajustar CI o su documentación si es necesario para garantizar Docker. Mantener pruebas unitarias inyectadas para errores y límite de tiempo difíciles de reproducir.

Eventos en tiempo real: ninguno. No se agrega Socket.IO ni se emiten eventos.

## Risks / Trade-offs

- [Docker no disponible] → documentar el requisito; fallar de manera explícita en lugar de omitir integración.
- [Readiness bajo presión del pool o red caída] → limitar el tiempo total y liberar recursos; probar fallos y recuperación.
- [Información sensible en errores del driver] → registrar categorías seguras y comprobar logs y respuestas con secretos representativos.
- [Migración incompatible con versiones anteriores] → exigir migraciones aditivas compatibles y probar reejecución antes de cambios de dominio.

## Migration Plan

En local, levantar PostgreSQL, configurar `DATABASE_URL`, ejecutar el comando de migración y después iniciar la API; ejecutar las pruebas aisladas y `verify`. La migración inicial no modifica datos de negocio. Ante fallo, detener el avance y corregir la migración antes de reintentar; revertir el código no borra el historial ni los datos. No se ejecutan operaciones de despliegue en este cambio.
