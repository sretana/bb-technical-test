# Diseño técnico — Sistema de Gestión de Solicitudes

**Productos B&B | Prueba técnica — Analista Programador II**  
**Versión:** 1.0 | **Fecha:** 15/12/2026

## 1. Arquitectura y stack
Monolito modular, tres contenedores: React/Vite/TypeScript servido por Nginx, Node.js 24/Express/TypeScript y PostgreSQL 16. Backend: pg, Zod, Axios, bcrypt, jsonwebtoken, cookie-parser, Helmet, express-rate-limit, Pino; pruebas Vitest y Supertest. Frontend: Material UI, React Hook Form, Zod y React Router. Sin ORM, broker, CQRS ni framework DI.

```mermaid
flowchart LR
    Browser[Navegador] -->|8080| FE
    subgraph Docker
      FE[React / Nginx] -->|/api| BE[Express :3000]
      BE --> DB[(PostgreSQL :5432)]
    end
    BE --> MAIL[API de correos B&B]
```

Nginx actúa como reverse proxy; backend y BD accesibles por DNS interno de Compose. Solo frontend publicado al host por defecto. Capas: presentation (rutas, controladores, validación, middleware), application (casos de uso y puertos), domain (entidades y reglas), infrastructure (adaptadores de BD, correo, seguridad y logs). Dependencias hacia el interior; composition root explícito.

## 2. Modelo de datos
Todos los campos son NOT NULL salvo codigo_http. Fechas TIMESTAMPTZ DEFAULT now(), IDs SERIAL PK, correo normalizado antes de persistir.

| Tabla | Columnas |
|---|---|
| usuarios | id, nombre VARCHAR(150), correo VARCHAR(254) UNIQUE, password_hash VARCHAR(255), creado_en |
| solicitudes | id, usuario_id INTEGER FK usuarios, nombre VARCHAR(150), correo VARCHAR(254) UNIQUE, asunto VARCHAR(200), mensaje VARCHAR(5000), estado_correo VARCHAR(10) DEFAULT 'PENDIENTE', creado_en |
| bitacora_correos | id, solicitud_id INTEGER FK solicitudes, respuesta_api JSONB, codigo_http INTEGER nullable, fecha_envio |

```mermaid
erDiagram
    usuarios ||--o{ solicitudes : registra
    solicitudes ||--o{ bitacora_correos : genera
```

CHECK estado_correo IN ('PENDIENTE','ENVIADO','ERROR'); checks de campos no vacíos y normalización de correo. Índices: solicitudes(usuario_id, creado_en DESC, id DESC) para listado propio; bitacora_correos(solicitud_id, fecha_envio DESC, id DESC). PK y UNIQUE generan sus propios índices. No duplicarlos. FK sin borrado en cascada (no existe caso de uso de eliminación).

## 3. API REST
| Método y ruta | Acceso | Resultado |
|---|---|---|
| GET /api/health | Público | 200 {status, db}; 503 si BD no disponible |
| POST /api/auth/register | Público | 201 usuario sin hash |
| POST /api/auth/login | Público | 200 usuario y cookie |
| GET /api/auth/me | Sesión | 200 usuario actual |
| POST /api/auth/logout | Sesión | 204 elimina cookie |
| POST /api/solicitudes | Sesión | 201 solicitud creada y estado_correo |
| GET /api/solicitudes?page=1&limit=10 | Sesión | 200 {data,total,page} |
| GET /api/solicitudes/:id | Propietario | 200 solicitud con bitacora y metadatos de reintento |
| POST /api/solicitudes/:id/retry | Propietario | 200 resultado actualizado, incluso si el proveedor falla |

Contratos propuestos: registro `{nombre, correo, password}`; login `{correo, password}`; creación `{nombre, correo, asunto, mensaje}`. Usuario público `{id,nombre,correo}`. Solicitud: columnas del modelo excepto usuario_id (no necesario para UI); detalle agrega `bitacora`, `intentos`, `reintentos_restantes`, `puede_reintentar`. Listado puede omitir mensaje y bitácora. ID, page y limit deben ser enteros positivos; limit máximo 100; rechazar parámetros inválidos con 400. Orden estable por fecha e ID. Total restringido al propietario.

Errores uniformes: `{"error":{"code":"DUPLICATE_REQUEST_EMAIL","message":"Ya existe una solicitud para este correo electrónico."}}`. Validación 400 con detalles por campo cuando aplique; 401 sesión/credenciales; 403 CSRF; 404 recurso inexistente o ajeno; 409 duplicado, estado incompatible o límite agotado; 429 rate limit; 500 error inesperado; 503 health degradado. No exponer stack traces.

## 4. Persistencia, concurrencia y correo
1. Validar y autenticar; insertar solicitud PENDIENTE y confirmar commit.
2. Invocar proveedor fuera de transacción, con timeout de 10 s.
3. En una transacción corta y usando el mismo cliente pg, insertar bitácora y actualizar estado; commit o rollback conjunto.
4. Devolver 201 si creación y resultado se persistieron, incluso si estado ERROR.

Reintento: transacción corta que bloquea la fila propia (`SELECT ... FOR UPDATE`), comprueba ERROR y cuenta intentos registrados; si hay menos de 1 + MAX_EMAIL_RETRIES, cambia a PENDIENTE y confirma. Solo entonces invoca proveedor y finaliza igual que el envío inicial. No mantener locks durante HTTP. La restricción UNIQUE resuelve carreras de creación; mapear la violación de la restricción correspondiente a 409.

Puerto EmailService con adaptadores MockEmailService y HttpEmailService. El mock es determinista y configurable (éxito, error, timeout); registrar explícitamente que es simulado. El adaptador HTTP consume POST /api/emails/send con to, subject, body, priority y templateData según contrato; cc, bcc y attachments vacíos si el proveedor lo admite. Autenticación y criterio exacto de éxito pendientes de confirmación. No inventar contrato de respuesta. Guardar respuesta sanitizada; en fallos de transporte usar codigo_http null y JSON con categoría de error. No realizar reintentos HTTP automáticos.

Limitación: una caída entre reserva y finalización deja PENDIENTE y puede dejar un intento sin bitácora final. No hay garantía exactly-once ni recuperación automática. No reintentar automáticamente estados ambiguos; documentar para producción una estrategia de reconciliación, outbox e idempotencia del proveedor.

## 5. Seguridad
JWT firmado con secreto robusto de entorno, algoritmo explícito, expiración de 1 hora configurable y subject de usuario. Cookie HttpOnly, SameSite=Lax, Path=/; Secure en HTTPS (desactivado únicamente para desarrollo HTTP local). Logout elimina cookie; no revoca JWT previamente sustraídos. No refresh token.

Protección CSRF propuesta: verificar Origin contra APP_ORIGIN en operaciones de escritura (incluyendo login/registro/logout), exigir JSON en peticiones con cuerpo y cabecera personalizada en escrituras; rechazar orígenes ausentes/no autorizados en navegador. Sin CORS permisivo; documentar cabeceras requeridas en Postman/curl. Rate limit en login y registro, además de límite de tamaño de body. bcrypt asíncrono, factor de trabajo inicial 12, validar máximo 72 bytes. No registrar contraseñas, tokens ni cuerpos sensibles. Consultas parametrizadas; usuario_id obtenido exclusivamente del JWT. No renderizar HTML externo sin sanitizar.

## 6. Configuración y despliegue
| Variable | Uso / ejemplo no secreto |
|---|---|
| POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD | Configuración de BD |
| DB_HOST, DB_PORT | db, 5432 |
| PORT | 3000 |
| JWT_SECRET, JWT_EXPIRES_IN | Secreto obligatorio, 1h |
| APP_ORIGIN, COOKIE_SECURE | http://localhost:8080, false en local |
| MAIL_PROVIDER | mock / http |
| MAIL_API_URL, MAIL_API_KEY | Pendientes de proveedor |
| MAIL_API_TIMEOUT_MS | 10000 |
| MAX_EMAIL_RETRIES | 3 |
| MOCK_MAIL_RESULT | success / error / timeout |
| VITE_API_URL | /api (configuración de build) |

Validar entorno al inicio; modo http requiere configuración real. .env ignorado por Git; .env.example sin secretos reales. Dockerfiles por aplicación, frontend multi-stage Node → Nginx, backend compilación TypeScript y runtime con dependencias de producción. Compose: healthcheck pg_isready, depends_on service_healthy, volumen persistente, init.sql montado en inicialización (solo volumen nuevo). Documentar reinicialización destructiva por separado. Nginx debe soportar fallback SPA y proxy /api conservando ruta. Timeout del proxy mayor que timeout de correo.

## 7. Estructura y frontend
```
backend/src/{domain,application,infrastructure,presentation,config,shared}
backend/src/{app.ts,server.ts}
backend/tests/{unit,integration}
frontend/src/{features,components,services,context,routes}
database/init.sql
docs/
postman/
docker-compose.yml
.env.example
README.md
```
Frontend: login, registro, listado paginado, nueva solicitud, detalle y bitácora. Context de sesión restaurado con /auth/me; rutas protegidas, manejo 401, estados loading/error/empty, bloqueo de doble submit. Mostrar estado y reintentos restantes; indicar modo simulado. URL de API por variable Vite, no secreto.

## 8. ADR resumidos
| ID | Decisión | Alternativa / consecuencia |
|---|---|---|
| ADR-001 | Node/Express | ASP.NET permitido; se prioriza stack solicitado y simplicidad |
| ADR-002 | TypeScript full stack | JS reduce setup, TS aporta contratos tipados |
| ADR-003 | Capas simplificadas | Evitar microservicios y abstracciones excesivas |
| ADR-004 | pg directo | ORM innecesario para tres tablas; SQL explícito |
| ADR-005 | Puerto de correo | Evita acoplar caso de uso al proveedor; permite mock |
| ADR-006 | Persistir antes de enviar | Evita pérdida de solicitud; posible PENDIENTE huérfano |
| ADR-007 | Reintento manual limitado | Sin worker; recuperación depende del usuario |
| ADR-008 | Nginx reverse proxy | Mismo origen; evita publicar BD y API directamente |
| ADR-009 | JWT + bcrypt | Sin almacén de sesiones; revocación inmediata no disponible |
| ADR-010 | UNIQUE en BD | Validación previa sola no evita carreras |
| ADR-011 | Transacciones cortas | Sin locks durante HTTP; no atomicidad con proveedor |
| ADR-012 | Cookie HttpOnly + CSRF | Reduce exposición a JS; requiere controles de origen |

## 9. Plan mínimo de verificación (pendiente de ejecución)
| Caso | RF | Resultado esperado |
|---|---|---|
| CP-001 Registro/login válidos e inválidos | 011–013 | Sesión válida; hash no expuesto; errores claros |
| CP-002 Sin sesión / recurso ajeno / CSRF | 014–015 | 401 / 404 / 403 |
| CP-003 Campos inválidos | 002 | 400 sin persistencia ni correo |
| CP-004 Creación con éxito | 001,003,004 | 201 ENVIADO, bitácora |
| CP-005 Fallo/timeout correo | 001,003,004 | 201 ERROR, bitácora |
| CP-006 Duplicado concurrente | 001 | Una creación, otra 409 |
| CP-007 Listado/detalle propios | 005–008 | Orden, paginación y aislamiento |
| CP-008 Reintento exitoso/fallido | 009 | Nuevo registro de bitácora, estado correcto |
| CP-009 Reintento concurrente/agotado | 009 | No superar límite ni duplicar intentos concurrentes |
| CP-010 Health y reinicio Compose | 010 | Salud correcta y persistencia |
| CP-011 Proveedor real | 003 | Confirmación y captura real, pendiente de acceso |

## 10. Entrega y limitaciones
README, .env.example, Dockerfiles, Compose, init.sql, colección Postman o curl, capturas y presentación; commits descriptivos por etapa. No afirmar pruebas ejecutadas hasta verificarlas. La integración real, evidencia de correo y alcance permitido de IA siguen pendientes de confirmación. Los detalles de CSRF, contratos adicionales, índices y configuración son precisiones técnicas propuestas para implementar el diseño aprobado, no exigencias textuales del enunciado.
