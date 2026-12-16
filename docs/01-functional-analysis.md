# Análisis funcional — Sistema de Gestión de Solicitudes

**Productos B&B | Prueba técnica — Analista Programador II**  
**Versión:** 1.0 | **Fecha:** 15/12/2026

## 1. Objetivo y alcance
Registrar y consultar solicitudes, persistirlas en PostgreSQL y notificar al destinatario mediante el API de correos B&B. La solicitud debe conservarse aunque falle el correo. Se incorporan autenticación y reintentos manuales como extensiones del alcance mínimo.

| ID | Requerimiento | Alcance |
|---|---|---|
| RF-001 | Registrar solicitud | Obligatorio |
| RF-002 | Validar datos | Obligatorio |
| RF-003 | Enviar confirmación | Obligatorio |
| RF-004 | Registrar resultado del envío | Obligatorio |
| RF-005 | Listar solicitudes paginadas | Obligatorio |
| RF-006 | Consultar detalle | Obligatorio |
| RF-007 | Mostrar estado del correo | Obligatorio |
| RF-008 | Consultar bitácora | Obligatorio |
| RF-009 | Reintentar correo fallido | Adicional del enunciado |
| RF-010 | Consultar salud del API y BD | Obligatorio |
| RF-011 | Registrar cuenta | Extensión propia |
| RF-012 | Iniciar sesión | Extensión propia |
| RF-013 | Cerrar sesión | Extensión propia |
| RF-014 | Proteger recursos por autenticación y propiedad | Extensión propia |
| RF-015 | Asociar solicitud a su creador | Extensión propia |

Fuera de alcance: roles, recuperación de contraseña, verificación de correo, edición y eliminación de solicitudes, adjuntos, reportes y reintentos automáticos. No se gestiona el estado de atención de una solicitud.

## 2. Actores y casos de uso
Usuario: registra cuenta, inicia sesión, registra solicitudes para destinatarios, consulta sus propias solicitudes y reintenta correos. Proveedor B&B: procesa envíos. Operador técnico: configura y verifica disponibilidad.

| ID | Caso de uso | RF |
|---|---|---|
| CU-001 | Registrar solicitud | 001–004, 015 |
| CU-002 | Listar solicitudes propias | 005, 007, 014 |
| CU-003 | Consultar detalle y bitácora | 006–008, 014 |
| CU-004 | Reintentar correo | 009, 014 |
| CU-005 | Verificar salud | 010 |
| CU-006 | Registrar cuenta | 011 |
| CU-007 | Iniciar/cerrar sesión | 012–014 |

## 3. Reglas de negocio

### Registro y validación
- RN-001–004: nombre, correo, asunto y mensaje obligatorios; correo válido; rechazar campos vacíos o solo espacios. Datos inválidos no generan persistencia ni envío.
- RN-005–007: persistir antes del envío, estado inicial PENDIENTE; ID y fecha generados por BD.
- RN-008, RN-038–042: correo de destinatario único globalmente, independiente de la cuenta. Normalizar correo con trim y minúsculas. Duplicado: HTTP 409, sin envío; restricción UNIQUE en BD. Una persona no puede recibir una segunda solicitud aunque cambie el asunto.

| Campo | Restricción |
|---|---|
| Nombre | 1–150 caracteres |
| Correo | Formato válido, máximo 254 caracteres |
| Asunto | 1–200 caracteres |
| Mensaje | 1–5000 caracteres |

Validación equivalente en cliente y servidor; restricciones de integridad en BD. No limitar nombres a letras ASCII.

### Envío y bitácora
- RN-009–010: enviar al destinatario después del commit inicial; flujo síncrono dentro de la petición.
- RN-011–013: confirmación del proveedor → ENVIADO; error o timeout → ERROR. No revertir solicitud por fallo externo. ENVIADO significa aceptación por el proveedor, no entrega al buzón.
- RN-014–016: registrar cada resultado de envío y conservar historial; no almacenar credenciales ni cabeceras sensibles.
- RN-017–022, RN-043–049: reintento manual solo desde ERROR, sin crear solicitud nueva; impedir concurrencia; ENVIADO no admite reintento. Máximo 3 reintentos adicionales (4 intentos totales), configurable. Al agotar el límite permanece ERROR. El backend valida el límite y el frontend deshabilita la acción.

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE
    PENDIENTE --> ENVIADO: Aceptación
    PENDIENTE --> ERROR: Fallo o timeout
    ERROR --> PENDIENTE: Reintento permitido
```

### Consultas y autenticación
- RN-023–029: ordenar solicitudes por fecha e ID descendentes; paginación en servidor, 10 por defecto, máximo 100; página sin resultados devuelve colección vacía; detalle inexistente devuelve 404; bitácora más reciente primero.
- RN-030–038: correo de cuenta único y normalizado; contraseña hasheada; credenciales inválidas con mensaje genérico; endpoints de solicitudes protegidos; registro, login y health públicos; JWT con vigencia limitada; asociar solicitud al usuario autenticado.
- RN-050: solo el propietario puede consultar, ver bitácora o reintentar una solicitud. Recursos ajenos devuelven 404.
- RN-051: nombre de cuenta obligatorio (150 caracteres máximo), correo válido (254 máximo), contraseña de al menos 8 caracteres y máximo 72 bytes para bcrypt. Confirmación de contraseña en cliente.

## 4. Flujo principal y alternativo
1. Usuario autenticado completa formulario; servidor valida.
2. Se crea solicitud PENDIENTE y se confirma persistencia.
3. Se invoca proveedor con timeout configurable de 10 segundos.
4. Se actualiza estado y registra bitácora en una transacción.
5. HTTP 201 tanto si el correo fue aceptado como si falló, siempre que el resultado se haya persistido correctamente.

Datos inválidos: 400. Duplicado: 409. Sin sesión: 401. Fallo de persistencia: error interno; no enviar si falla la creación inicial. La interfaz distingue creación exitosa con correo aceptado, creación exitosa con correo fallido y fallo de registro. No afirmar que se envió un correo real en modo simulado.

## 5. Requerimientos no funcionales
RNF-001–012: ejecución con `docker compose up --build`; secretos en entorno; SQL parametrizado; validación servidor; separación por capas; healthcheck de BD; timeout configurable; logs y errores centralizados; volumen persistente; dependencias sustituibles para pruebas; interfaz responsive con estados de carga; dependencias y documentación versionadas.

## 6. Decisiones aprobadas
| ID | Decisión |
|---|---|
| D-001 | Autenticación con registro y login |
| D-002 | Longitudes de campos definidas en sección 3 |
| D-003 | Unicidad de correo de solicitud |
| D-004 | Envío síncrono después de persistir |
| D-005 | Reintentos manuales limitados |
| D-006 | Paginación 10/100 |
| D-007 | Timeout configurable de 10 s |
| D-008 | Proveedor simulado para desarrollo y pruebas |
| D-009 | Interfaz y documentación en español; código en inglés; tablas y rutas exigidas en español |
| D-010 | Acceso exclusivo a solicitudes propias |
| D-011 | Destinatario independiente y único globalmente |
| D-012 | Tres reintentos adicionales |
| D-013 | JWT en cookie HttpOnly con protección CSRF |

## 7. Pendientes y riesgos
Pendientes: URL, credenciales, autenticación, contrato de respuesta, ambiente de pruebas e idempotencia del proveedor; aclaración del alcance de IA (instrucciones contradictorias). La captura de correo real depende del acceso. Un timeout puede representar un envío aceptado sin respuesta y provocar duplicados al reintentar. Una interrupción del proceso puede dejar PENDIENTE sin recuperación automática. La unicidad global puede revelar indirectamente que un destinatario ya existe; no devolver datos de la solicitud ajena. Revisar esta política antes de producción.

Fuente: enunciado de la prueba técnica B&B, páginas 1–5, y decisiones de diseño aprobadas el 15/12/2026.
