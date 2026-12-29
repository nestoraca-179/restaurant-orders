# Evaluación de requirements.md (v1.3)

**Veredicto:** bloqueantes resueltos e incorporados en requirements.md v1.5 (reglas RN-01 … RN-48). Las propuestas importantes (D6-D12) se deciden en el cambio que las toque.

## Resueltas (incorporadas en requirements.md v1.4)

| # | Decisión | Reglas |
|---|---|---|
| D1 / D2 | Tres estados: Abierta, Solicitada, Pagada. Una cuenta sin pedidos vigentes no cuenta ni ocupa la mesa | RN-07, 11 |
| D3 | 2 decimales. Subtotal + IVA por renglón, sumados por pedido; el IVA del renglón sale por diferencia para respetar el precio del menú. Se agrega tarifa 0% | RN-23..25 |
| D4 | La cuenta fija la tasa en su primer pedido y la conserva | RN-38 |
| D5 | Varias opciones de moneda y tasa; una activa por restaurante | RN-33 |
| Pagos | El pago mixto va a caja; el sistema no gestiona el cobro | RN-40 |
| Reclamos | Anular o descontar lo entregado queda fuera del MVP | Sección 4 |
| Reseñas | Una por mesa en cada visita | RN-44 |

## Importantes (propuesta por defecto, se puede avanzar)

| # | Tema | Propuesta |
|---|---|---|
| D6 | Checklist de cocina | Marcar el primer ítem pasa a `Preparando`; marcar el último pasa a `Listo`. Se puede desmarcar solo mientras no esté `Listo` |
| D7 | QR fijo y unirse sin aprobación: alguien con una foto del QR puede pedir o ver cuentas | Token opaco regenerable, límite de peticiones y la confirmación del mesero (RN-13). Riesgo aceptado para la demo; PIN de mesa después |
| D8 | Push en iPhone | Web Push en iOS exige instalar la web como app. SignalR con sonido como canal principal; push como complemento |
| D9 | Doble envío o dos meseros a la vez | Clave de idempotencia al enviar y concurrencia optimista al cambiar estado |
| D10 | Reporte de las 23:45 con el servidor caído | Ventana `[23:45 ayer, 23:45 hoy)` hora de Caracas; si no se envió, se genera al arrancar, una sola vez |
| D11 | Base de los porcentajes del reporte | Pedidos creados en la ventana; ventas según fecha de pago |
| D12 | Alias único | Entre comensales de cuentas no pagadas de la mesa |
