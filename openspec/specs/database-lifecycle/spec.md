# database-lifecycle Specification

## Purpose

Proporcionar una conexión a PostgreSQL y un mecanismo versionado y repetible para preparar su esquema.

## Requirements

### Requirement: Conexión configurable a PostgreSQL
El sistema SHALL usar la conexión PostgreSQL proporcionada mediante `DATABASE_URL` y SHALL cerrar sus recursos al finalizar. Este requisito técnico no corresponde a una regla RN-xx.

#### Scenario: Configuración válida
- **WHEN** la API recibe una URL válida para una base PostgreSQL disponible
- **THEN** puede ejecutar consultas y libera sus conexiones al cerrarse

#### Scenario: Configuración ausente o inválida
- **WHEN** falta `DATABASE_URL` o su formato no es válido
- **THEN** la API informa explícitamente del error de configuración sin mostrar credenciales

### Requirement: Migraciones versionadas y repetibles
El comando de migración SHALL aplicar en orden las migraciones versionadas pendientes y registrar cuáles fueron aplicadas. Este requisito técnico no corresponde a una regla RN-xx.

#### Scenario: Base nueva
- **WHEN** se ejecuta el comando con acceso a una base nueva
- **THEN** se aplican las migraciones pendientes y se registra su aplicación

#### Scenario: Reejecución
- **WHEN** se vuelve a ejecutar el comando sin migraciones pendientes
- **THEN** finaliza correctamente sin volver a aplicar las migraciones ya registradas ni alterar datos existentes

#### Scenario: Migración fallida
- **WHEN** una migración contiene SQL inválido
- **THEN** el comando termina con error, no la registra como aplicada y no presenta éxito

#### Scenario: Permisos insuficientes
- **WHEN** la identidad configurada no tiene permisos para ejecutar una migración pendiente
- **THEN** el comando termina con error y no la registra como aplicada
