# Design

## Context

Ver [proposal.md](./proposal.md) para el motivo y el alcance. Las reglas RN-24 y RN-25 fijan hoy dos decimales; RN-28 protege importes de pedidos e histórico, y RN-38 fija valores por cuenta. El repositorio aún no tiene módulos de dominio, persistencia de restaurante/cuentas ni rutas de negocio; la API y `packages/shared` solo contienen el esqueleto de salud.

La estructura prevista es un monolito Fastify, contratos Zod en `packages/shared`, PostgreSQL con Drizzle y Socket.IO. Los datos se aíslan por `restaurantId`, y todo cambio de estado y su auditoría se confirman en una misma transacción.

## Goals / Non-Goals

**Goals:**
- Aplicar una precisión monetaria coherente desde el precio de menú hasta IVA, servicio y totales en divisa y bolívares.
- Mantener una fuente común para conversión, escala fija y redondeo de montos.
- Conservar precios existentes, instantáneas de pedidos, precisión de cuentas abiertas e importes históricos.
- Permitir previsualizar de forma segura el efecto de reducir decimales y auditar la configuración.

**Non-Goals:**
- Cambiar la fuente, frecuencia, formato o precisión propia de las tasas de cambio.
- Reescribir precios guardados cuando se cambia la precisión.
- Recalcular cuentas o pedidos históricos.
- Cambiar las tarifas fiscales, porcentajes de servicio o sus reglas de aplicación.

## Decisions

### Representación y cálculo monetario

- Persistir todos los montos como enteros de unidades de 1/10.000 (`BIGINT` en PostgreSQL). Los contratos JSON transportan estos enteros como cadenas decimales para evitar pérdida de precisión por límites numéricos de JavaScript.
- Crear en `packages/shared` un único módulo monetario tipado que convierta entre unidades enteras y representación decimal, aplique el redondeo mitad hacia arriba a una precisión de 2 a 4 decimales y calcule importes finales. Redondear el precio unitario antes de multiplicar por cantidad; derivar IVA del renglón por diferencia entre total y subtotal. No duplicar lógica monetaria en API o web.
- Usar `decimal.js` para las operaciones exactas con porcentajes y tasas antes de cuantizar el resultado mediante el módulo monetario. Justificación: lo prescribe la arquitectura del proyecto para porcentajes y tasas; actualmente no está declarado como dependencia de `packages/shared`. Mantener el valor y la escala de la tasa independientes de la precisión de moneda.
- Alternativa descartada: almacenar `numeric` con escala variable o redondear el precio al guardar. La primera dispersa la política de redondeo entre la base y los clientes; la segunda altera precios ingresados y no permite cuentas con precisiones distintas.

### Configuración, cuentas y aislamiento

- Añadir `restaurants.money_precision` con rango 2..4 y default 2. Todas las lecturas/escrituras administrativas verifican rol gerente y filtran por `restaurantId`.
- Añadir `accounts.money_precision`, nullable solo antes del primer pedido. El envío del primer pedido fija la precisión bajo la misma transacción que confirma el pedido, leyendo la configuración del restaurante en esa transacción. Si el envío falla, la cuenta sigue sin precisión fijada. Las solicitudes posteriores y el menú asociado a esa cuenta usan el valor fijado.
- Cuentas preexistentes reciben precisión 2 en la migración para conservar su comportamiento actual. Una cuenta nueva sin pedidos usa la precisión vigente del restaurante para presentar el menú, sin fijarla hasta su primer envío.
- Alternativa descartada: leer siempre la configuración vigente para toda cuenta. Haría que una cuenta abierta cambiara sus precios y totales tras un ajuste administrativo.

### API, esquemas y previsualización

- Añadir esquemas Zod compartidos para precisión (`2 | 3 | 4`), solicitud/resultado de previsualización y respuesta de actualización. Las respuestas de menú/cuenta incluirán la precisión aplicada; los montos usarán unidades enteras serializadas como cadenas.
- Añadir `GET /api/manager/restaurant/money-precision` para consultar la configuración, `POST /api/manager/restaurant/money-precision/preview` con la precisión objetivo para obtener los platos publicados afectados y sus valores visibles actuales y futuros, y `PUT /api/manager/restaurant/money-precision` para guardar el cambio.
- La vista previa incluirá una versión o huella del conjunto de precios evaluado. Al reducir, la actualización exige esa referencia y vuelve a comprobarla dentro de la transacción; si cambiaron precios/configuración desde la vista previa, responderá `409 PREVIEW_STALE` sin aplicar el cambio, para que el gerente consulte una vista previa nueva.
- En la actualización, validar rango y permiso, aplicar la configuración y escribir evento de auditoría con valor anterior/nuevo en una transacción. Fallos de validación devuelven `400`; falta de permiso, `403`; vista previa obsoleta, `409`. No se actualizan filas de precios ni de pedidos.
- Al guardar, emitir `restaurant.money-precision.changed` en la sala del restaurante para actualizar vistas que usan la configuración predeterminada. El evento no sustituye la precisión fijada en cuentas abiertas; las consultas y clientes de cuenta siguen usando el valor de la cuenta. Al fijar una precisión por primer pedido, emitir `account.money-precision.fixed` a los suscriptores de esa cuenta.

### Migración y despliegue

- Migrar todos los campos que representen montos (precios, instantáneas, totales y pagos) de centavos enteros a unidades de 1/10.000 multiplicando el entero existente por 100. Es una conversión exacta de representación: no redondea ni cambia el valor económico guardado. No transformar porcentajes ni tasas.
- Añadir `restaurants.money_precision NOT NULL DEFAULT 2` con restricción de rango y `accounts.money_precision` con restricción de rango y nulabilidad solo para cuentas todavía sin pedido.
- Asignar precisión 2 a cuentas existentes sin recalcular sus importes históricos. Conservar instantáneas de precio del pedido y demás totales tal como están, trasladados exactamente a la escala nueva.
- Desplegar la migración antes de la API que lee unidades de 1/10.000. El rollback del código es compatible mientras la base no dependa de escrituras a cuatro decimales; para revertir tras aceptar montos de mayor precisión, respaldar y exportar los montos a una copia antes de cualquier migración inversa, y no truncarlos silenciosamente a centavos.

## Risks / Trade-offs

- [La conversión de todas las columnas monetarias puede omitir un campo nuevo o legado] → Inventariar columnas por semántica y validar conteos, rangos y equivalencia exacta antes/después; excluir tasas y porcentajes explícitamente.
- [Una vista previa puede quedar desactualizada por cambios de catálogo concurrentes] → Exigir versión/huella al guardar y responder conflicto sin cambiar configuración cuando ya no coincida.
- [Un pedido concurrente con el ajuste del gerente podría fijar una precisión inesperada] → Leer configuración y fijarla junto con el primer pedido bajo una transacción con bloqueo/actualización condicional; documentar y probar el orden serializado.
- [La precisión de salida puede perderse en JSON o en formato de interfaz] → Transportar unidades enteras como cadenas y usar los mismos esquemas y funciones compartidas en web y API.
- [Una reversión después de aceptar importes de 3 o 4 decimales no cabe en columnas de centavos] → No hacer rollback destructivo; requerir una decisión explícita de producto para truncar o preservar escala antes de migrar datos a un formato anterior.
