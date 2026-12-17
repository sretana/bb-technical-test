# Ejemplos de consumo del API

Los siguientes ejemplos permiten validar los endpoints de la aplicación utilizando curl desde Windows PowerShell.

## 1. Requisitos

- Aplicación ejecutándose mediante Docker Compose.
- curl instalado.
- Proveedor de correos en modo simulado.

## 2. Configuración inicial

Ejecutar los comandos en una misma sesión de PowerShell.

```powershell
$origin = "http://localhost:8080"
$baseUrl = "$origin/api"
$email = "demo.$([guid]::NewGuid().ToString('N'))@example.com"
$password = "TestPassword123!"
$cookieJar = Join-Path $env:TEMP "bb-$([guid]::NewGuid()).cookies"
```

Las credenciales de este ejemplo corresponden a un usuario ficticio de prueba.

Las cookies se almacenan temporalmente fuera del repositorio.

## 3. Health check

```powershell
curl.exe -i "$baseUrl/health"
```

Respuesta esperada: HTTP 200.

```json
{
  "status": "ok",
  "db": "connected"
}
```

## 4. Registrar usuario

```powershell
$registerBody = @{
    name = "Usuario de demostracion"
    email = $email
    password = $password
} | ConvertTo-Json -Compress

$registerBody | curl.exe -i -X POST "$baseUrl/auth/register" `
  -H "Content-Type: application/json" `
  -H "Origin: $origin" `
  --data-binary "@-"
```

Respuesta esperada: HTTP 201 con la información del usuario registrado.

## 5. Iniciar sesión

```powershell
$loginBody = @{
    email = $email
    password = $password
} | ConvertTo-Json -Compress

$loginBody | curl.exe -sS --fail-with-body `
  -X POST "$baseUrl/auth/login" `
  -H "Content-Type: application/json" `
  -H "Origin: $origin" `
  -c "$cookieJar" `
  --data-binary "@-"
```

Respuesta esperada: HTTP 200.

El servidor establece las cookies de autenticación y protección CSRF.

### Obtener el token CSRF

```powershell
$csrfLine = Get-Content $cookieJar |
  Where-Object { $_ -match "`tbb_csrf_token`t" } |
  Select-Object -First 1

if (-not $csrfLine) {
    throw "No se encontro la cookie CSRF."
}

$csrfToken = [uri]::UnescapeDataString(
    ($csrfLine -split "`t")[-1]
)
```

El token CSRF se enviará mediante el encabezado `X-CSRF-Token` en las operaciones que modifican el estado de la aplicación.

## 6. Consultar usuario autenticado

```powershell
curl.exe -i "$baseUrl/auth/me" `
  -b "$cookieJar"
```

Respuesta esperada: HTTP 200.

## 7. Registrar solicitud

```powershell
$requestBody = @{
    nombre = "Destinatario de prueba"
    correo = "destinatario@example.com"
    asunto = "Solicitud de informacion"
    mensaje = "Solicitud creada para validar el funcionamiento del sistema."
} | ConvertTo-Json -Compress

$response = $requestBody | curl.exe -sS --fail-with-body `
  -X POST "$baseUrl/solicitudes" `
  -H "Content-Type: application/json" `
  -H "Origin: $origin" `
  -H "X-CSRF-Token: $csrfToken" `
  -b "$cookieJar" `
  --data-binary "@-"

if ($LASTEXITCODE -ne 0) {
    throw "No fue posible registrar la solicitud: $response"
}

$createdRequest = ($response -join "`n") | ConvertFrom-Json

$requestId = $createdRequest.id

$createdRequest
```

Respuesta esperada: HTTP 201.

El estado del correo dependerá de la configuración del proveedor.

Ejemplo de respuesta:

```json
{
  "id": 1,
  "nombre": "Destinatario de prueba",
  "correo": "destinatario@example.com",
  "asunto": "Solicitud de informacion",
  "mensaje": "Solicitud creada para validar el funcionamiento del sistema.",
  "estado_correo": "ENVIADO",
  "creado_en": "2026-12-17T08:00:00.000Z"
}
```

El identificador, la fecha y el estado son ilustrativos.

## 8. Consultar solicitudes paginadas

```powershell
curl.exe -i "$baseUrl/solicitudes?page=1&limit=10" `
  -b "$cookieJar"
```

Respuesta esperada: HTTP 200, con la estructura:

```json
{
  "data": [],
  "total": 0,
  "page": 1
}
```

El arreglo `data` contiene las solicitudes pertenecientes al usuario autenticado.

## 9. Consultar detalle

```powershell
curl.exe -i "$baseUrl/solicitudes/$requestId" `
  -b "$cookieJar"
```

Respuesta esperada: HTTP 200.

La respuesta incluye la información de la solicitud y el arreglo `bitacora_correos` con los intentos de envío registrados.

## 10. Reintentar envío

Esta operación requiere una solicitud con estado ERROR y reintentos disponibles.

Para simular un fallo, configurar previamente en el archivo `.env` de la raíz:

```env
MAIL_PROVIDER=mock
MAIL_MOCK_SUCCESS=false
```

Recrear el backend:

```powershell
docker compose up -d --force-recreate backend
```

Ejecutar nuevamente el ejemplo de registro de solicitud del apartado 7 para obtener una solicitud con estado ERROR.

Para simular un reintento exitoso, restaurar:

```env
MAIL_MOCK_SUCCESS=true
```

Recrear nuevamente el backend:

```powershell
docker compose up -d --force-recreate backend
```

Ejecutar el reintento:

```powershell
curl.exe -i -X POST "$baseUrl/solicitudes/$requestId/retry" `
  -H "Origin: $origin" `
  -H "X-CSRF-Token: $csrfToken" `
  -b "$cookieJar"
```

Consultar nuevamente el detalle:

```powershell
curl.exe -i "$baseUrl/solicitudes/$requestId" `
  -b "$cookieJar"
```

La bitácora debe contener el intento inicial y el reintento realizado.

## 11. Escenarios de error

### Acceso sin autenticación

```powershell
curl.exe -i "$baseUrl/solicitudes"
```

Respuesta esperada: HTTP 401.

### Petición sin token CSRF

```powershell
$requestBody | curl.exe -i `
  -X POST "$baseUrl/solicitudes" `
  -H "Content-Type: application/json" `
  -H "Origin: $origin" `
  -b "$cookieJar" `
  --data-binary "@-"
```

Respuesta esperada: HTTP 403.

### Identificador inválido

```powershell
curl.exe -i "$baseUrl/solicitudes/abc" `
  -b "$cookieJar"
```

Respuesta esperada: error de validación.

### Paginación fuera del límite permitido

```powershell
curl.exe -i "$baseUrl/solicitudes?page=1&limit=101" `
  -b "$cookieJar"
```

Respuesta esperada: HTTP 400.

## 12. Cerrar sesión

```powershell
curl.exe -i -X POST "$baseUrl/auth/logout" `
  -H "Origin: $origin" `
  -H "X-CSRF-Token: $csrfToken" `
  -b "$cookieJar" `
  -c "$cookieJar"
```

Respuesta esperada: HTTP 204.

Eliminar el archivo temporal de cookies:

```powershell
Remove-Item $cookieJar -ErrorAction SilentlyContinue
```