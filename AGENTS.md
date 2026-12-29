# AGENTS.md

Sistema de pedidos por QR para restaurantes (Venezuela). MVP de demo, multi-restaurante.

## Fuentes de verdad, en orden
1. `openspec/specs/` y el cambio activo en `openspec/changes/`
2. `docs/requirements.md` (RN-01..48 = numeral de la sección 6)
3. `docs/02-architecture.md` y `docs/06-project-structure.md`

Si se contradicen o falta una regla, detente y pregunta.

## Comandos
- Verificar todo: `npm run verify` · Formatear: `npm run format`
- BD local: `docker compose -f deploy/compose.dev.yaml up -d`
- API: `npm run dev:api` · Web: `npm run dev:web`

## Reglas de código
- TypeScript estricto, ESM, sin `any`. La API se ejecuta con Node sin compilar: solo sintaxis borrable e imports con extensión `.ts`.
- Organización por funcionalidad en `apps/api/src/features`.
- Entradas y salidas validadas con esquemas Zod de `packages/shared`.
- Dinero en unidades enteras de 1/10.000; precisión por restaurante configurable de 2 a 4 decimales (2 por defecto), redondeo `ROUND_HALF_UP`. Conversión y redondeo de montos en un único módulo compartido de `packages/shared`; nunca punto flotante con montos.
- Porcentajes y tasas con `decimal.js`; su precisión y configuración son independientes de la precisión monetaria.
- IVA por renglón = total − subtotal (RN-24).
- Fechas en UTC; día de negocio en `America/Caracas`.
- Toda consulta de datos de restaurante filtra por `restaurantId`, además de RLS.
- Cada cambio de estado escribe auditoría en la misma transacción.
- Código e identificadores en inglés; interfaz y documentos en español.
- Sin librerías nuevas sin justificarlo en `design.md`.

## Pruebas
- Cada escenario de spec tiene prueba, con la regla en el nombre: `test('RN-24 ...')`.
- Integración contra PostgreSQL real.
- No borres ni debilites pruebas para ponerlas en verde.

## Git
Conventional Commits, una rama por cambio, sin push directo a `main`, sin secretos en el repo.
