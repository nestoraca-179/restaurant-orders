# Requisitos: sistema inteligente de pedidos para restaurantes

**Versión:** 1.5 (MVP para demos) · **Fecha:** 28/12/2026 · **Mercado inicial:** Venezuela

---

## 1. El problema

En un restaurante tradicional:

- El cliente espera al mesero.
- El menú tarda en llegar.
- Los pedidos se anotan a mano.
- Hay errores en los pedidos.

**Solución:** cada mesa tiene un código QR que abre la web del restaurante. El comensal consulta el menú, pide desde su teléfono, sigue su pedido y solicita la cuenta.

**Objetivo del MVP:** demostrar el ciclo completo (escanear, pedir, confirmar, preparar, entregar y cobrar), con una base preparada para varios restaurantes.

---

## 2. Quién lo usa

| Rol | Descripción | Acceso |
|---|---|---|
| Comensal | Cliente sentado en una mesa | QR, sin registro |
| Mesero | Atiende mesas, confirma, entrega y cobra | Usuario y clave |
| Jefe de cocina | Gestiona la preparación y los platos | Usuario y clave |
| Gerente | Administra su restaurante | Usuario y clave |
| Superusuario | Administra la plataforma | Usuario y clave |

---

## 3. Qué puede hacer cada uno

### Comensal
- Escanear el QR y **abrir su propia cuenta** o **unirse a una cuenta** de la mesa.
- Indicar un nombre o alias al abrir o unirse a una cuenta, sin registro.
- Ver el menú con precios, detalles, disponibilidad, tiempo estimado y etiquetas.
- Añadir ítems al carrito, con observaciones, y enviar el pedido.
- Modificar o cancelar su pedido **solo antes de la confirmación**.
- Pedir rondas adicionales.
- Ver el estado de los pedidos.
- Llamar al mesero.
- Ver el nombre y la clave del wifi.
- Solicitar la cuenta y elegir un método de pago.
- Ver el total en bolívares y los datos de pago móvil.
- Dejar una reseña y abrir el enlace para reseñar en Google.

### Mesero
- Recibir notificaciones push de pedidos, llamadas y solicitudes de cuenta.
- Revisar cada pedido (quién lo hizo y en qué mesa) y verificar la disponibilidad.
- Confirmar, editar o rechazar antes de enviarlo a cocina.
- Indicar **obligatoriamente** el motivo al editar o rechazar.
- Marcar pedidos como **Entregado**.
- Generar el pedido de reemplazo de uno anulado.
- Verificar pagos, marcar cada cuenta como **Pagada**.
- Ver el panel de cuentas por mesa.
- Mover pedidos entre cuentas no pagadas.

### Jefe de cocina
- Ver la pantalla de pedidos.
- Mover pedidos a **Preparando** y a **Listo**.
- Marcar el avance de cada ítem del pedido.
- Crear y editar platos (sin cambiar precios).
- Asignar etiquetas a los platos y crear nuevas.
- Marcar platos como disponibles o no disponibles.
- Definir el tiempo estimado de preparación.
- Anular pedidos confirmados, con motivo obligatorio.

### Gerente
- Ver y gestionar el menú.
- Asignar y cambiar precios (único rol del restaurante que puede).
- Mostrar u ocultar platos al público.
- Anular pedidos confirmados, con motivo obligatorio.
- Ocultar reseñas ofensivas.
- Registrar y modificar la tasa del día.
- Verificar pagos y cerrar cuentas.
- Ver el panel de cuentas por mesa y mover pedidos entre cuentas no pagadas.
- Administrar y asignar etiquetas.
- Gestionar mesas, códigos QR y usuarios del personal.
- Configurar wifi, pago móvil, métodos de pago, recargo por servicio y enlace de Google.
- Ver ventas del día y consultar reportes.

### Superusuario
- Crear, activar y desactivar restaurantes.
- Crear la cuenta del gerente de cada restaurante.
- Dar soporte sobre la configuración de la plataforma.

### Pantalla de pedidos
- Una sola vista, que puede proyectarse en varios sitios.
- Tres columnas: **Nuevos**, **Preparando** y **Listos**.
- Cada tarjeta muestra mesa, ítems, observaciones, tiempo y checklist. Ejemplo: Papas fritas (Lista), Refresco (Listo), Hamburguesa (En proceso).

---

## 4. Qué queda afuera (v1)

El sistema **NO** debe:

- Emitir factura fiscal.
- Integrarse todavía con un ERP (solo quedar preparado).
- Procesar ni verificar pagos automáticamente.
- Aceptar en línea Zelle, Binance, transferencias ni tarjetas.
- Anular o descontar pedidos ya entregados.
- Gestionar pagos mixtos.
- Dividir una cuenta ya creada (solo quedar preparado para una versión futura).
- Repartir un mismo plato entre varias cuentas.
- Exigir registro al comensal.
- Publicar reseñas en Google en nombre del comensal.
- Enviar notificaciones por WhatsApp.
- Gestionar delivery, reservas, inventario de insumos, propinas ni nómina.
- Ofrecer una app nativa.

---

## 5. Qué datos guarda

| Entidad | Datos principales |
|---|---|
| Restaurante | Nombre, wifi y clave, datos de pago móvil, métodos de pago activos, recargo por servicio, precisión monetaria (2 a 4 decimales, 2 por defecto), moneda de referencia, fuente de tasa, enlace de Google, estado |
| Usuario del personal | Nombre, correo, clave cifrada, rol, restaurante, estado |
| Mesa | Número, identificador QR, estado |
| Cuenta | Mesa, visita, alias del titular, apertura, cierre, estado, precisión monetaria fijada al primer pedido, subtotal, IVA, servicio, total en divisa, tasa aplicada, total en Bs |
| Etiqueta | Nombre, tipo (alérgeno o informativa), origen (catálogo base o del restaurante), platos asociados |
| Comensal en la cuenta | Alias, identificador temporal del dispositivo |
| Categoría y plato | Nombre, descripción, imagen (opcional), visible, precio base, % IVA, precio final, tiempo estimado, disponibilidad y fecha desde la que no está disponible |
| Pedido (ronda) | Cuenta, comensal, estado, observaciones, mesero que confirma, motivo de edición, rechazo o anulación, pedido original que reemplaza |
| Ítem de pedido | Plato, cantidad, precio e IVA al momento del pedido, estado de preparación |
| Registro de actividad (log) | Tipo de acción, usuario o alias, fecha, hora, motivo (si aplica), elemento afectado (pedido, cobro, precio, etc.), valor anterior y nuevo |
| Tasa del día | Restaurante, fecha, valor, origen (manual o automático), quién la modificó |
| Llamada al mesero | Mesa, hora, atendida por |
| Pago | Cuenta, método, monto, referencia, verificado por, fecha |
| Reseña | Visita de la mesa, etiquetas, comentario, fecha, visible u oculta |
| Reporte | Restaurante, fecha, contenido, estado del envío |

Cada mesa admite **varias cuentas**; cada pedido pertenece a una cuenta y registra el comensal que lo hizo.

---

## 6. Reglas del negocio

### Mesa y cuenta
1. Una mesa puede tener varias cuentas abiertas a la vez.
2. Al escanear el QR, el comensal elige **"Abrir mi cuenta"** o **"Unirme a la cuenta de..."**. Unirse no requiere aprobación.
3. El alias no se repite entre comensales de una misma mesa.

**Estados de la cuenta:** solo tres.

| Estado | Significado | Pasa a |
|---|---|---|
| Abierta | Se está consumiendo y se pueden pedir más rondas | Solicitada |
| Solicitada | Se pidió la cuenta y falta el pago | Pagada, o Abierta si se agrega una ronda |
| Pagada | El mesero o gerente marcó el pago; es final | — |

Una cuenta sin pedidos vigentes (sin pedidos, o todos cancelados, rechazados o anulados) no aparece en el panel ni ocupa la mesa. Quien fue invitado se une a la cuenta existente; no necesita abrir otra.
4. Lo que se brinde a otra persona se pide en la cuenta de quien invita.
5. Cada plato pertenece a una sola cuenta.
6. Cada cuenta calcula su IVA, servicio y total en Bs, y se solicita y paga por separado, directo al restaurante.
7. El mesero o el gerente puede mover pedidos entre cuentas no pagadas para corregir errores; queda en el log y los totales se recalculan. **No permite crear una cuenta nueva a partir de otra**.
8. Para solicitar una cuenta, todas sus rondas deben estar **Entregadas, Canceladas, Rechazadas o Anuladas**.
9. Si la cuenta se solicitó y no se ha pagado, se puede anexar una ronda: se genera una cuenta actualizada que reemplaza a la anterior. Si ya está pagada, la ronda abre una cuenta nueva.
10. Solo el mesero o el gerente marcan una cuenta como **Pagada**.
11. La mesa se libera cuando todas las cuentas con pedidos vigentes están **Pagadas**, o cuando ninguna tiene pedidos vigentes.
12. El panel muestra cada cuenta de la mesa como **Pagada** o **Pendiente**. Ejemplo, Mesa 7: Alejandro (Pagado), Luis (Pagado), Ana (Pendiente).

### Pedidos
13. Todo pedido requiere confirmación del mesero antes de llegar a cocina.
14. Flujo: `Por confirmar → Nuevo → Preparando → Listo → Entregado`.
15. Desde *Por confirmar* puede pasar a *Cancelado* (comensal) o *Rechazado* (mesero).
16. No se pueden saltar estados ni retroceder.
17. Cocina cambia a Preparando y Listo; el mesero, a Entregado.
18. Un pedido pasa a Listo solo cuando todos sus ítems están listos.
19. Confirmado el pedido, no se puede modificar. Si no se puede cumplir, el jefe de cocina o el gerente lo **anula** con motivo obligatorio, antes de su entrega.
20. El mesero consulta al comensal y genera un pedido nuevo copiando el anterior, ajusta los productos y lo envía directo a **Nuevos**. El original queda **Anulado** y no se cobra.
21. En el pedido de reemplazo, los productos copiados conservan su precio original y los nuevos toman el precio vigente.
22. No se pueden pedir platos no disponibles; se valida al enviar, y el mesero la verifica antes de confirmar.

### Precios, IVA y servicio
23. El precio mostrado al comensal **siempre incluye IVA** (tarifa de un tabulador predefinido: 0% exento, 8%, 16% por defecto, o 31%).
24. Al cargar un precio existe el check **"Precio con IVA incluido"**:

| Check | Se escribe | Base | IVA 16% (ejemplo) | Precio final |
|---|---|---|---|---|
| Marcado | 116,00 | 100,00 | 16,00 | 116,00 |
| Sin marcar | 200,00 | 200,00 | 32,00 | 232,00 |

**Cálculo** (montos almacenados como enteros en unidades de 1/10.000; cada restaurante configura de 2 a 4 decimales, con 2 por defecto y redondeo mitad hacia arriba):

- El precio guardado no se modifica al cambiar la precisión. Para mostrarlo y calcular un pedido, se redondea primero el precio unitario a la precisión aplicable y luego se multiplica por la cantidad.
- Total del renglón = precio unitario redondeado × cantidad.
- Subtotal del renglón (sin IVA) = total del renglón / (1 + tarifa), redondeado.
- IVA del renglón = total del renglón − subtotal del renglón.
- Subtotal del pedido = suma de subtotales; IVA = suma del IVA de los renglones; total = subtotal + IVA.
- Los montos de IVA, servicio y totales en divisa y bolívares usan la precisión fijada por la cuenta en su primer pedido. La precisión de la tasa de cambio es independiente.

25. El recargo por servicio es configurable por restaurante (puede ser 0%), se calcula sobre la base sin IVA, no forma parte de la base del IVA y se muestra desglosado. El importe se redondea a la precisión monetaria fijada por la cuenta. Ejemplo: base 100 + IVA 16 + servicio 10% (10) = **126**.
26. Un plato sin precio no se publica.
27. Cada plato tiene un control **Visible**, independiente de la disponibilidad, para ocultarlo al público aunque tenga precio y esté disponible.
28. Un cambio de precio o de precisión monetaria no modifica los precios guardados, los pedidos ya enviados ni el histórico. El precio unitario redondeado, los importes y la precisión aplicados a cada pedido se conservan; los registros históricos no se recalculan por cambios posteriores.

### Etiquetas y alérgenos
29. Existe un catálogo base de etiquetas (mariscos, maní, gluten, sin gluten, alto en calorías, etc.), ampliable por restaurante.
30. El gerente y el jefe de cocina las administran y asignan a los platos.
31. Se muestran en las tarjetas del menú; las de **alérgenos** se destacan de forma distinta a las informativas.
32. El menú muestra el aviso *"Si tienes alergias, consulta al personal"*: la falta de una etiqueta no garantiza que el plato esté libre de ese ingrediente.

### Tasa de cambio
33. La plataforma ofrece varias opciones de moneda y tasa (USD BCV, EUR BCV, USDT, personalizada y las que se agreguen). Cada restaurante tiene **una sola activa** para sus precios y la conversión a bolívares.
34. Hay un solo valor de tasa por restaurante y día; el gerente puede modificarlo.
35. Debe existir un punto de extensión (endpoint, microservicio o worker) para cargar la tasa en horas programadas desde una fuente externa por definir.
36. La carga automática solo aplica si no existe un valor de tasa para ese día.
37. Sin tasa del día, se usa la última registrada y se alerta al gerente.
38. La cuenta fija la tasa vigente y la precisión monetaria del restaurante al enviar su primer pedido, y conserva ambas hasta cerrarse aunque cambien posteriormente. La precisión monetaria es de 2 a 4 decimales, con 2 por defecto; no modifica la precisión propia de las tasas. El comensal de una cuenta abierta ve el menú y los importes calculados con la precisión fijada por su cuenta. El total en Bs se calcula con la tasa de esa cuenta al solicitarla.

### Pagos
39. Métodos: pago móvil, efectivo en la mesa y pago en caja. Cada restaurante activa los que acepte (mínimo uno).
40. Con pago móvil solo se muestran el total en Bs y los datos del negocio; la verificación es manual. Los pagos mixtos se hacen en caja: el sistema no desglosa ni gestiona el cobro.

### Reportes
41. Se envían por correo **solo al gerente**, todos los días a las **23:45** (hora de Venezuela), y se consultan en el panel.
42. Incluyen ventas del día (cuentas pagadas), platos más vendidos, platos no disponibles desde hace **5 días o más**, pedidos generados y porcentajes de pagados, anulados, cancelados y rechazados.
43. Cada reporte cubre desde las 23:45 del día anterior, para no perder ventas nocturnas.

### Reseñas y seguridad
44. Hay **una sola reseña por mesa en cada visita** (desde el primer pedido hasta que se libera), sin importar cuántas cuentas tenga. Admite etiquetas prefijadas (puntual, delicioso, buena atención) o texto libre, y se muestra en la web. El gerente puede ocultar las ofensivas.
45. El botón para reseñar en Google se muestra a **todos**, sin filtrar por satisfacción.
46. Cada restaurante solo accede a sus propios datos.
47. Cada rol solo accede a sus funciones.
48. Toda acción queda registrada en el log, indicando qué afectó.

---

## Pendientes (no bloqueantes)

- Definir la fuente externa para la carga automática de la tasa.
