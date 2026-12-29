# Tasks

## 1. Módulo monetario compartido

- [ ] 1.1 Implementar en `packages/shared` el tipo de monto en unidades enteras de 1/10.000 y las funciones únicas de conversión/cuantización a 2..4 decimales con mitad hacia arriba; verificar con pruebas unitarias `RN-24` que 1,235 con precisión 2 y cantidad 3 produce 3,72, además de límites, montos negativos si se admiten y precisión 4.
- [ ] 1.2 Implementar con el módulo compartido cálculos por renglón, IVA por diferencia, servicio y total en divisa/bolívares, manteniendo porcentajes y tasas independientes; verificar con pruebas `RN-24` y `RN-25` los valores redondeados y que alterar precisión monetaria no altera tasas.
- [ ] 1.3 Añadir esquemas Zod compartidos para precisión, configuración, previsualización, actualización y montos serializados como enteros decimales en cadenas; verificar con pruebas que acepta 2, 3 y 4 y rechaza valores fuera de rango y formatos monetarios inválidos.

## 2. Persistencia y configuración del gerente

- [ ] 2.1 Crear migración para almacenar montos como enteros de 1/10.000, precisión por restaurante y precisión nullable de cuenta hasta su primer pedido; convertir centavos históricos por factor 100 sin redondear precios ni recalcular registros, y verificar con integración PostgreSQL la equivalencia de precios, instantáneas, totales y pagos, defaults, restricciones y aislamiento por restaurante.
- [ ] 2.2 Implementar consulta y actualización de configuración, previsualización de precios afectados y rechazo de vistas previas obsoletas; verificar con pruebas de integración `RN-24` y `RN-28` acceso exclusivo del gerente, rango inválido, datos limitados por `restaurantId`, lista/valores redondeados y respuesta `409` si cambia el catálogo antes de guardar.
- [ ] 2.3 Registrar cambio de precisión y auditoría en la misma transacción; verificar con integración que el evento contiene usuario, fecha, valor anterior/nuevo y que el fallo de auditoría revierte la configuración.

## 3. Cuentas, pedidos y presentación de montos

- [ ] 3.1 Fijar la precisión vigente en la transacción del primer pedido y usarla para nuevos pedidos, servicio, IVA y totales; verificar con integración `RN-01`, `RN-06`, `RN-09`, `RN-24`, `RN-25` y `RN-38` que pedidos rechazados no fijan precisión y que las cuentas existentes conservan sus precios y montos.
- [ ] 3.2 Adaptar lecturas de menú y cuenta para usar la precisión fijada en una cuenta y la configuración actual cuando aún no tenga primer pedido; verificar con pruebas `RN-28` y `RN-38` que una cuenta abierta con 4 decimales sigue viendo y calculando a 4 después de reducir el restaurante a 2, mientras una cuenta nueva fija 2.
- [ ] 3.3 Preservar el precio del plato y los valores históricos de pedidos/cuentas al cambiar configuración o precio del menú; verificar con integración `RN-28` que consultas históricas no recalculan y que los pedidos enviados mantienen sus importes originales.

## 4. Panel, tiempo real y documentación

- [ ] 4.1 Añadir al panel del gerente la selección 2..4 y la previsualización obligatoria de precios afectados antes de reducir; verificar con pruebas de interfaz que el gerente ve valores actuales/futuros, puede continuar si no hay afectados y recibe errores de permiso o vista previa vencida sin éxito aparente.
- [ ] 4.2 Emitir eventos de cambio de configuración y de precisión fijada por cuenta, actualizando vistas que usan la configuración predeterminada sin cambiar las abiertas; verificar con pruebas de integración Socket.IO que los eventos se limitan a salas del restaurante/cuenta correspondiente y que una cuenta de 4 decimales no adopta el evento de 2.
- [ ] 4.3 Actualizar `AGENTS.md` para reemplazar el requisito de centavos por enteros de 1/10.000, precisión configurable y uso del módulo compartido; actualizar `docs/requirements.md` para reflejar los cambios a RN-24, RN-25, RN-28 y RN-38 y sus pruebas, y verificar con `npm run trace` que las pruebas nombran cada regla cubierta.
- [ ] 4.4 Ejecutar `npm run verify` y corregir cualquier regresión de lint, tipos, pruebas, build o trazabilidad antes de entregar el cambio.
