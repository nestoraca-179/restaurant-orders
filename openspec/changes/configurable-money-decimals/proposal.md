# Proposal

## Why

El cálculo actual fija todos los montos a dos decimales, lo que no permite a cada restaurante elegir cómo presentar y calcular sus importes. La precisión configurable debe conservar precios originales e históricos, y mantener coherentes el menú, las cuentas abiertas y sus totales.

## What Changes

- Permitir que el gerente configure entre 2 y 4 decimales por restaurante, con 2 como valor predeterminado y redondeo mitad hacia arriba.
- Representar los montos monetarios como enteros en unidades de 1/10.000 y centralizar su conversión y redondeo en un módulo compartido; mantener las tasas de cambio separadas.
- Aplicar la precisión configurada a precios mostrados y cálculos de IVA, servicio, totales en divisa y bolívares, sin reescribir los precios guardados.
- Fijar la precisión de cada cuenta al enviar su primer pedido. Las cuentas abiertas conservan esa precisión aunque cambie la configuración del restaurante; sus comensales ven el menú con la precisión de su cuenta. El histórico no se recalcula.
- Antes de reducir la precisión, mostrar al gerente los precios que se mostrarán redondeados y registrar el cambio de configuración en auditoría.
- Actualizar `AGENTS.md` y `docs/requirements.md` para reflejar las nuevas reglas y pruebas.

## Capabilities

### New Capabilities

- `money-precision`: Configuración de precisión monetaria por restaurante, cálculo y presentación de montos en menú y cuentas, conservación de precisión e histórico, vista previa del redondeo y auditoría.

### Modified Capabilities

No hay capacidades existentes en `openspec/specs/`. El comportamiento de RN-24, RN-25, RN-28 y RN-38 se ampliará mediante la nueva capacidad.

## Impact

- `packages/shared`: esquemas de entrada/salida y módulo único de conversión y redondeo monetario.
- `apps/api`: configuración y permisos de gerente, persistencia de precisión del restaurante y de cuentas, cálculos, auditoría y consultas del menú/cuenta.
- `apps/web`: panel del gerente con vista previa previa a la reducción y menú del comensal adaptado a la precisión de su cuenta.
- PostgreSQL: migración para la precisión por restaurante/cuenta y montos almacenados en unidades de 1/10.000, preservando los precios existentes.
- `AGENTS.md`, `docs/requirements.md` y pruebas de reglas RN-24, RN-25, RN-28 y RN-38.
