# service-operability Specification

## Purpose

Permitir comprobar el estado de la API y diagnosticar fallos mediante registros técnicos estructurados y seguros.

## Requirements

### Requirement: Comprobación de vida independiente de PostgreSQL
El sistema SHALL conservar `GET /api/health/live` público, con respuesta HTTP 200 y JSON `{"status":"ok"}` mientras la API atienda solicitudes, independientemente de PostgreSQL. Este requisito técnico no corresponde a una regla RN-xx.

#### Scenario: Base indisponible
- **WHEN** la API está en ejecución y PostgreSQL no está disponible
- **THEN** una solicitud sin credenciales a `/api/health/live` recibe HTTP 200 y `{"status":"ok"}`

### Requirement: Comprobación de disponibilidad de PostgreSQL
El sistema SHALL ofrecer `GET /api/health/ready` público y comprobar PostgreSQL con una consulta real acotada en el tiempo antes de informar disponibilidad. Este requisito técnico no corresponde a una regla RN-xx.

#### Scenario: Base disponible
- **WHEN** una solicitud sin credenciales consulta `/api/health/ready` y la consulta a PostgreSQL funciona
- **THEN** recibe HTTP 200 y `{"status":"ok"}`

#### Scenario: Base indisponible o sin permisos de consulta
- **WHEN** PostgreSQL rechaza o no responde a la comprobación dentro del plazo configurado
- **THEN** la solicitud recibe HTTP 503 y `{"status":"unavailable"}`, sin detalles de conexión

#### Scenario: Recuperación de la base
- **WHEN** PostgreSQL vuelve a estar disponible después de un fallo
- **THEN** una comprobación posterior exitosa recibe HTTP 200 y `{"status":"ok"}`

### Requirement: Registros técnicos estructurados sin secretos
El sistema SHALL emitir logs técnicos estructurados de solicitudes y fallos, sin incluir credenciales, cookies, tokens ni la URL de conexión. Este requisito técnico no corresponde a una regla RN-xx; no sustituye la auditoría de negocio.

#### Scenario: Solicitud con datos sensibles
- **WHEN** una solicitud incluye cabeceras de autorización o cookies
- **THEN** los registros no contienen sus valores

#### Scenario: Fallo de conexión
- **WHEN** falla una conexión a PostgreSQL
- **THEN** se registra el fallo sin contraseña, token ni URL de conexión y la respuesta pública no revela esos datos
