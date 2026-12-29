# Arquitectura y stack

## Metodología: SDD Spec-Anchored con OpenSpec
La spec se escribe antes, **permanece** en el repo como descripción vigente del sistema y cada cambio la actualiza mediante un delta.

| Variante | Decisión y motivo |
|---|---|
| Spec-First | Descartada: la spec se abandona tras implementar; hay 48 reglas que seguirán evolucionando |
| **Spec-Anchored** | Elegida: conserva las reglas junto al código y permite verificarlas |
| Spec-as-Source | Descartada: el código se regenera desde la spec; herramientas poco maduras y menos control |

El ancla se comprueba: cada regla RN-xx citada en `openspec/specs` necesita una prueba (`npm run trace`). La comprobación verifica que la prueba nombra la regla, no que sea buena: eso lo revisa `reviewer` y tú.

## Stack
| Capa | Elección |
|---|---|
| Runtime | Node 24 LTS, TypeScript (ejecución nativa, sin paso de build en la API) |
| API | Fastify 5 |
| Contrato | Esquemas Zod en `packages/shared`, usados por API y web |
| Datos | PostgreSQL 18, Drizzle ORM con migraciones SQL |
| Tiempo real | Socket.IO, salas por restaurante y rol |
| Auth | Sesiones en BD con cookie httpOnly; claves con Argon2. Comensal: token opaco por cuenta |
| Trabajos | croner con zona `America/Caracas`, ejecución registrada en BD para no repetir |
| Correo y push | Nodemailer, web-push |
| Web | React 19, Vite, TanStack Query, React Router, Tailwind, PWA |
| Pruebas | Vitest, Testcontainers, Playwright |
| Calidad | Biome (lint y formato), `tsc` |

El arranque incluye Fastify, React, Zod, Vitest y Biome. Lo demás se agrega en el cambio que lo necesite.

## Por qué Fastify + TypeScript
- Un lenguaje y un solo juego de esquemas para API y web.
- Validación y serialización por esquema; logs estructurados (Pino) incluidos.
- Buen soporte de tiempo real y proceso liviano para un VPS.

**Costos asumidos y cómo se cubren**
- Sin `decimal` nativo: centavos enteros y `decimal.js`.
- Sin filtro global de tenant como en EF: funciones de acceso que exigen `restaurantId`, RLS en PostgreSQL y pruebas de aislamiento.
- Auth, sesiones y trabajos se ensamblan con librerías: pocas, fijadas con lockfile y revisadas por Dependabot.

## Por qué PostgreSQL
Cuentas, pedidos y pagos necesitan transacciones; los reportes cruzan datos; las reglas de unicidad (una tasa por día, una reseña por visita) van como restricciones. Una base documental no aporta ventajas aquí.

## Arquitectura: monolito modular
Un despliegue: Fastify sirve la API, Socket.IO y la web compilada. Sin microservicios, Redis, broker ni Kubernetes.
Preparado para ERP con identificadores estables y eventos internos.
