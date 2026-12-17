# B&B — Gestión de solicitudes

Aplicación web para el registro, consulta y seguimiento de solicitudes con envío de correos de confirmación.

Prueba técnica para la posición de Analista Programador II (Semi Senior).

## 1. Funcionalidades

- Registro e inicio de sesión de usuarios.
- Autenticación mediante JWT y cookies HttpOnly.
- Protección CSRF.
- Registro de solicitudes con validación de datos.
- Envío de correos mediante un proveedor configurable.
- Consulta de solicitudes con paginación.
- Visualización del estado de envío.
- Consulta de detalle y bitácora de correos.
- Reintentos manuales de envíos fallidos.
- Aislamiento de las solicitudes por usuario.
- Proveedor simulado de correos para desarrollo y demostración.

## 2. Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend | React, TypeScript, Vite |
| Interfaz | Material UI |
| Formularios | React Hook Form, Zod |
| Cliente HTTP | Axios |
| Backend | Node.js 24, Express 5, TypeScript |
| Base de datos | PostgreSQL 16 |
| Acceso a datos | node-postgres (pg) |
| Autenticación | JWT, bcrypt |
| Logging | Pino |
| Servidor web y proxy inverso | Nginx |
| Contenedores | Docker y Docker Compose |

## 3. Arquitectura

El sistema se compone de tres servicios que se comunican mediante una red interna de Docker.

```mermaid
flowchart LR
    A[Navegador] -->|HTTP 8080| B[Frontend - Nginx]
    B -->|REST API| C[Backend - Express]
    C -->|SQL| D[(PostgreSQL)]
    C -->|HTTP| E[Proveedor de correos]
```

Nginx sirve los archivos estáticos generados por Vite y redirige las peticiones del API al backend.

El backend concentra la lógica de negocio, la autenticación, la persistencia y la integración con el proveedor de correos.

## 4. Estructura del proyecto

```text
bb-technical-test/
├── backend/
│   ├── src/
│   │   ├── application/
│   │   ├── config/
│   │   ├── domain/
│   │   ├── infrastructure/
│   │   └── presentation/
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── database/
│   └── init.sql
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── config/
│   │   ├── features/
│   │   ├── routes/
│   │   └── shared/
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docs/
│   ├── 01-functional-analysis.md
│   └── 02-technical-design.md
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## 5. Requisitos

Para ejecutar la aplicación mediante contenedores:

- Docker.
- Docker Compose.
- Git.

Para desarrollo local sin contenerizar el frontend o backend:

- Node.js 24.
- npm.

No es necesario instalar PostgreSQL ni Nginx directamente en el sistema operativo.

## 6. Instalación y ejecución

### 6.1. Configuración inicial

Desde la raíz del repositorio, crear el archivo `.env` a partir de `.env.example`.

En PowerShell:

```powershell
Copy-Item .env.example .env
```

En Linux o macOS:

```bash
cp .env.example .env
```

Configurar valores seguros para:

- `POSTGRES_PASSWORD`
- `JWT_SECRET`
- `CSRF_SECRET`

Los secretos JWT y CSRF deben ser diferentes y tener una longitud mínima de 32 caracteres.

Si se dispone de Node.js localmente, puede utilizarse el siguiente comando para generar un secreto aleatorio:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Ejecutar el comando independientemente para cada secreto.

No incluir los archivos `.env` ni credenciales reales en el repositorio.

### 6.2. Levantar la aplicación

```bash
docker compose up --build
```

Para ejecutarla en segundo plano:

```bash
docker compose up -d --build
```

Verificar los servicios:

```bash
docker compose ps
```

Acceder a la aplicación en:

http://localhost:8080

El usuario puede crear una cuenta desde la pantalla de registro. No se requieren usuarios preconfigurados.

### 6.3. Servicios disponibles

| Servicio | Dirección local |
|---|---|
| Frontend | http://localhost:8080 |
| Backend directo | http://localhost:3000 |
| PostgreSQL | localhost:5432 |
| Health check | http://localhost:8080/api/health |

Se recomienda acceder al API mediante el proxy inverso de Nginx.

### 6.4. Detener la aplicación

```bash
docker compose down
```

Los datos se conservan en el volumen persistente de PostgreSQL.

El script de inicialización de la base de datos se ejecuta al crear un volumen nuevo.

## 7. Variables de entorno

### 7.1. Base de datos

| Variable | Descripción | Valor de ejemplo |
|---|---|---|
| POSTGRES_DB | Nombre de la base de datos | bb_requests |
| POSTGRES_USER | Usuario de base de datos | bb_user |
| POSTGRES_PASSWORD | Contraseña de base de datos | Configurable |
| DB_HOST | Host de PostgreSQL | 127.0.0.1 |
| DB_PORT | Puerto de PostgreSQL | 5432 |
| DB_POOL_MAX | Máximo de conexiones del pool | 10 |
| DB_IDLE_TIMEOUT_MS | Tiempo máximo de inactividad | 30000 |
| DB_CONNECTION_TIMEOUT_MS | Timeout de conexión | 5000 |

Docker Compose sustituye `DB_HOST` por el nombre del servicio `db` cuando el backend se ejecuta dentro del contenedor.

### 7.2. Autenticación y seguridad

| Variable | Descripción | Valor de ejemplo |
|---|---|---|
| JWT_SECRET | Secreto de firma del JWT | Configurable |
| JWT_EXPIRATION_SECONDS | Vigencia del token en segundos | 3600 |
| JWT_ISSUER | Emisor del token | bb-technical-test-api |
| JWT_AUDIENCE | Audiencia del token | bb-technical-test-web |
| BCRYPT_ROUNDS | Factor de trabajo de bcrypt | 12 |
| AUTH_COOKIE_NAME | Nombre de la cookie de autenticación | bb_access_token |
| COOKIE_SECURE | Envío de cookies únicamente por HTTPS | false |
| CSRF_SECRET | Secreto utilizado para protección CSRF | Configurable |
| CSRF_COOKIE_NAME | Nombre de la cookie CSRF | bb_csrf_token |
| APP_ORIGIN | Origen autorizado del frontend | http://localhost:8080 |
| AUTH_RATE_LIMIT_WINDOW_MS | Ventana de limitación de peticiones | 900000 |
| AUTH_RATE_LIMIT_MAX | Máximo de peticiones de autenticación | 20 |

La configuración `COOKIE_SECURE=false` corresponde exclusivamente al entorno local HTTP. En un despliegue productivo se debe utilizar HTTPS y habilitar cookies seguras.

### 7.3. Integración de correos

| Variable | Descripción | Valor de ejemplo |
|---|---|---|
| MAIL_PROVIDER | Proveedor de correos | mock |
| MAIL_API_URL | URL completa del endpoint de envío | Sin configurar |
| MAIL_API_KEY | Credencial del proveedor | Sin configurar |
| MAIL_API_TIMEOUT_MS | Timeout del proveedor | 10000 |
| MAIL_MAX_RETRIES | Reintentos adicionales permitidos | 3 |
| MAIL_MOCK_SUCCESS | Resultado del proveedor simulado | true |
| MAIL_API_AUTH_HEADER | Encabezado de autenticación | Authorization |
| MAIL_API_AUTH_PREFIX | Prefijo de autenticación | Bearer |

### 7.4. Frontend

Para desarrollo local, crear `frontend/.env` a partir de `frontend/.env.example`.

| Variable | Descripción | Valor de ejemplo |
|---|---|---|
| VITE_API_URL | URL base del API | /api |
| VITE_CSRF_COOKIE_NAME | Nombre de la cookie CSRF | bb_csrf_token |
| VITE_MAX_EMAIL_RETRIES | Máximo de reintentos mostrado | 3 |
| VITE_API_TIMEOUT_MS | Timeout del cliente HTTP | 30000 |
| VITE_MAIL_SIMULATED | Visibilidad del indicador de simulación | true |

En Docker, estas variables se proporcionan durante la construcción del frontend.

No se almacenan secretos ni credenciales del proveedor de correo en las variables del frontend.

## 8. Endpoints del API

### Sistema

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/health | Estado del API y base de datos |

### Autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/auth/register | Registrar usuario |
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/me | Obtener usuario autenticado |
| POST | /api/auth/logout | Cerrar sesión |

### Solicitudes

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/solicitudes | Registrar solicitud y procesar correo |
| GET | /api/solicitudes?page=1&limit=10 | Consultar solicitudes paginadas |
| GET | /api/solicitudes/:id | Consultar detalle y bitácora |
| POST | /api/solicitudes/:id/retry | Reintentar envío fallido |

Los endpoints de solicitudes requieren autenticación.

Las operaciones autenticadas que modifican el estado requieren el encabezado `X-CSRF-Token`, además de una sesión válida.

## 9. Estados del correo

| Estado | Descripción |
|---|---|
| PENDIENTE | Envío pendiente de procesamiento o confirmación |
| ENVIADO | Envío aceptado por el proveedor |
| ERROR | El envío no pudo completarse correctamente |

El estado ENVIADO representa la aceptación del envío por parte del proveedor y no garantiza la entrega final en la bandeja de entrada del destinatario.

## 10. Proveedor simulado de correos

Se implementó un proveedor simulado para permitir el desarrollo, las pruebas y la demostración sin depender de credenciales externas.

### Simular un envío exitoso

Configurar en el archivo `.env`:

```env
MAIL_PROVIDER=mock
MAIL_MOCK_SUCCESS=true
```

### Simular un envío fallido

```env
MAIL_PROVIDER=mock
MAIL_MOCK_SUCCESS=false
```

Después de modificar el resultado del proveedor simulado:

```bash
docker compose up -d --force-recreate backend
```

Cuando ocurre un fallo, la solicitud permanece almacenada y el resultado se registra en la bitácora.

### Proveedor real

El adaptador HTTP está preparado para consumir el contrato de envío de correos indicado en el enunciado.

Para habilitarlo:

- Configurar `MAIL_PROVIDER=http`.
- Proporcionar la URL completa en `MAIL_API_URL`.
- Configurar las credenciales en `MAIL_API_KEY`.
- Ajustar el encabezado y prefijo de autenticación según el proveedor.

Reconstruir la aplicación:

```bash
docker compose up -d --build
```

La integración con el proveedor real queda pendiente de validación hasta disponer de la URL y credenciales autorizadas.

## 11. Decisiones técnicas

### Arquitectura por capas

El backend separa dominio, casos de uso, infraestructura y presentación.

Esta separación reduce el acoplamiento entre la lógica de negocio, el framework web, la base de datos y los servicios externos.

### Selección de Node.js

Se seleccionó Node.js con TypeScript para implementar una API REST con una estructura ligera y adecuada al alcance del sistema.

Se utilizó Node.js 24 por consistencia con el entorno de desarrollo, en lugar de la versión 20 sugerida en el enunciado.

### Persistencia

Se utiliza PostgreSQL con consultas parametrizadas mediante pg.

Se implementaron restricciones, índices, transacciones y un pool de conexiones compartido.

Los nombres de las tablas y columnas internas se definieron en inglés para mantener consistencia con el código. El API conserva los nombres y contratos funcionales solicitados.

### Procesamiento síncrono

La solicitud se persiste antes de enviar el correo.

Después de obtener la respuesta del proveedor, se actualiza el estado y se registra la bitácora. Un fallo del servicio externo no provoca la pérdida de la solicitud.

Este enfoque evita incorporar colas y procesos adicionales innecesarios para el alcance actual.

### Reintentos

El sistema permite hasta tres reintentos adicionales al envío inicial, mediante una configuración de entorno.

Los reintentos son manuales y únicamente se permiten para solicitudes en estado ERROR.

### Autenticación

Se incorporó autenticación como funcionalidad adicional para proteger el acceso a las solicitudes.

Cada usuario puede consultar únicamente las solicitudes que ha registrado.

El correo de registro del usuario es único. Las solicitudes pueden tener destinatarios repetidos.

### Seguridad

- Contraseñas almacenadas mediante hashing con bcrypt.
- JWT almacenado en cookies HttpOnly.
- Protección CSRF.
- Validación de datos mediante Zod.
- Limitación de peticiones de autenticación.
- Consultas SQL parametrizadas.
- Manejo centralizado de errores.
- Redacción de información sensible en los logs.
- Credenciales administradas mediante variables de entorno.

### Contenerización

Se utilizan imágenes multietapa para separar el entorno de compilación del entorno de ejecución.

PostgreSQL dispone de un volumen persistente y verificaciones de salud.

El frontend se distribuye mediante Nginx, que también actúa como proxy inverso del API.

### Diseño de interfaz

La interfaz utiliza Material UI con un tema personalizado basado en la propuesta visual Claro de Figma.

Se reutilizan componentes, layouts y estilos compartidos para mantener consistencia visual.

## 12. Desarrollo local

Con la base de datos ejecutándose mediante Docker:

```bash
docker compose up -d db
```

Backend:

```bash
cd backend
npm ci
npm run dev
```

Frontend, desde otra terminal:

```bash
cd frontend
npm ci
npm run dev
```

El servidor de desarrollo de Vite utiliza un proxy para comunicarse con el backend.

Si se ejecutan el frontend y backend localmente, deben detenerse primero los contenedores correspondientes para evitar conflictos de puertos.

## 13. Verificaciones de código

Backend:

```bash
npm run typecheck
npm run build
```

Frontend:

```bash
npm run typecheck
npm run lint
npm run build
```

Ejecutar los comandos desde la carpeta correspondiente.

## 14. Documentación

- [Análisis funcional](docs/01-functional-analysis.md)
- [Diseño técnico](docs/02-technical-design.md)
- [Ejemplos de consumo del API](docs/03-api-examples.md)
- [Reglas y uso de agente claude](docs/04-ai-usage.md)

## 15. Autoría

Susel Retana

Prueba técnica — Analista Programador II.