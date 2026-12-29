# Spec Delta

## Purpose

Define cómo cada restaurante configura y aplica su precisión monetaria sin alterar precios guardados, cuentas existentes ni registros históricos.

## ADDED Requirements

### Requirement: El gerente configura la precisión monetaria del restaurante (RN-24, RN-25)
El sistema SHALL permitir que solo el gerente configure entre 2 y 4 decimales para los montos monetarios del restaurante, usando 2 como valor predeterminado, y SHALL registrar el valor anterior y el nuevo en auditoría junto con el cambio.

#### Scenario: Configuración válida y auditada
- **WHEN** el gerente guarda una precisión válida para su restaurante
- **THEN** el sistema aplica esa precisión a la configuración del restaurante y registra en auditoría quién la cambió, cuándo y los valores anterior y nuevo

#### Scenario: Precisión fuera del rango
- **WHEN** un gerente intenta guardar una precisión menor que 2 o mayor que 4
- **THEN** el sistema rechaza el cambio, conserva la configuración vigente y comunica un error de validación

#### Scenario: Usuario sin permiso intenta cambiar la precisión
- **WHEN** un comensal, mesero u otro usuario que no sea gerente intenta cambiar la precisión
- **THEN** el sistema rechaza la operación sin modificar ni auditar una configuración exitosa

#### Scenario: Error al persistir la auditoría
- **WHEN** el cambio de precisión no puede registrarse íntegramente junto con su evento de auditoría
- **THEN** el sistema no aplica el cambio y deja intacta la configuración anterior

### Requirement: Los montos siguen una precisión decimal configurable (RN-24, RN-25)
El sistema SHALL expresar los montos como enteros en unidades de 1/10.000 y SHALL redondear los resultados monetarios a la precisión aplicable con el método mitad hacia arriba. SHALL calcular cada renglón redondeando primero el precio unitario a esa precisión y luego multiplicándolo por la cantidad; SHALL obtener el IVA por renglón como total del renglón menos subtotal del renglón.

#### Scenario: Precio unitario se redondea antes de multiplicar
- **WHEN** un pedido usa un precio unitario de 1,235 con precisión de 2 decimales y cantidad 3
- **THEN** el precio unitario se calcula como 1,24 y el total del renglón como 3,72, sin cambiar el precio guardado de 1,235

#### Scenario: Mitad hacia arriba en el límite de precisión
- **WHEN** un monto calculado cae exactamente a mitad de la unidad menor permitida por la precisión configurada
- **THEN** el sistema redondea hacia arriba a esa unidad

#### Scenario: IVA por renglón
- **WHEN** el sistema calcula el IVA de un renglón con cualquier precisión permitida
- **THEN** el IVA es la diferencia entre el total redondeado del renglón y su subtotal redondeado, y los totales de cuenta suman los importes de los renglones

#### Scenario: Totales de servicio y de ambas monedas
- **WHEN** el sistema calcula servicio, total en divisa o total en bolívares para una cuenta
- **THEN** aplica la precisión monetaria de esa cuenta a los resultados monetarios y calcula el servicio sobre la base sin IVA conforme a RN-25

#### Scenario: La configuración monetaria no cambia la tasa
- **WHEN** cambia la precisión monetaria del restaurante
- **THEN** el sistema conserva sin cambios la precisión y el valor de la tasa de cambio, y usa la tasa fijada por la cuenta para convertir su total en bolívares

### Requirement: El precio guardado no cambia por configuración ni por pedido (RN-24, RN-28)
El sistema SHALL conservar el precio del plato tal como fue guardado y SHALL usar el precio unitario redondeado a la precisión aplicable para mostrarlo y calcular nuevos renglones.

#### Scenario: Cambia la precisión del restaurante
- **WHEN** el gerente modifica la precisión monetaria
- **THEN** los precios guardados permanecen intactos y solo cambia cómo se muestran y calculan para el contexto de precisión aplicable

#### Scenario: Un pedido conserva el precio al momento de enviarse
- **WHEN** cambia el precio guardado de un plato después de que un pedido fue enviado
- **THEN** el pedido y su cuenta mantienen los importes fijados al enviar ese pedido

### Requirement: La cuenta fija su precisión en el primer pedido (RN-01, RN-06, RN-09, RN-28, RN-38)
El sistema SHALL fijar en cada cuenta la precisión vigente del restaurante al enviar el primer pedido y SHALL conservarla hasta el cierre de la cuenta. El histórico SHALL conservar los importes registrados sin recalcularlos por cambios posteriores.

#### Scenario: Primer pedido fija la precisión
- **WHEN** se envía el primer pedido de una cuenta
- **THEN** la cuenta fija la precisión vigente del restaurante para sus cálculos y presentación durante el resto de su ciclo de vida

#### Scenario: Cambio de 4 a 2 decimales con una cuenta abierta
- **GIVEN** una cuenta abierta fijó 4 decimales con su primer pedido
- **WHEN** el gerente reduce la precisión del restaurante a 2 decimales
- **THEN** la cuenta abierta conserva los 4 decimales para menú, nuevos pedidos y totales, mientras que las cuentas que inicien después fijan 2 decimales

#### Scenario: Comensal consulta el menú de una cuenta abierta
- **GIVEN** el comensal está asociado a una cuenta abierta que fijó su precisión
- **WHEN** consulta el menú
- **THEN** ve los precios con la precisión de esa cuenta, no con la configuración actual del restaurante

#### Scenario: Consulta de histórico después de reducir precisión
- **GIVEN** existen cuentas o pedidos registrados antes de reducir la precisión del restaurante
- **WHEN** el gerente o personal autorizado consulta esos registros
- **THEN** el sistema muestra los importes históricos originales y no los recalcula

### Requirement: La reducción de precisión presenta previamente los precios afectados (RN-24, RN-28)
El sistema SHALL mostrar al gerente, antes de guardar una reducción de precisión, cuáles precios publicados se mostrarán con un valor redondeado a la nueva precisión y cuál será ese valor.

#### Scenario: Previsualizar precios al reducir decimales
- **GIVEN** el restaurante usa 4 decimales y hay precios publicados que cambian al mostrarse con 2
- **WHEN** el gerente solicita reducir la precisión a 2 decimales
- **THEN** el sistema presenta cada precio afectado y su valor mostrado con la nueva precisión antes de aplicar el cambio

#### Scenario: Reducción sin precios afectados
- **GIVEN** ningún precio publicado cambia al mostrarse con la precisión objetivo
- **WHEN** el gerente solicita reducir la precisión
- **THEN** el sistema informa que no hay precios que se mostrarán redondeados y permite continuar con el cambio

#### Scenario: Usuario no gerente solicita previsualización
- **WHEN** un usuario que no sea gerente solicita la previsualización de reducción de precisión
- **THEN** el sistema rechaza la solicitud y no revela datos de precios del restaurante
