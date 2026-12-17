# Uso de Inteligencia Artificial

## 1. Objetivo

Durante el desarrollo de la solución se utilizaron herramientas
de inteligencia artificial como apoyo al análisis, documentación,
implementación y aseguramiento de calidad.

El objetivo fue optimizar el tiempo disponible, manteniendo
la revisión humana de las decisiones técnicas y los cambios
realizados en el proyecto.

## 2. Herramientas

| Herramienta | Propósito |
|---|---|
| ChatGPT | Apoyo en análisis, diseño técnico, ejemplos de implementación, documentación y resolución de problemas. |
| Claude Code | Generación asistida de pruebas unitarias mediante un agente especializado. |

## 3. Alcance de la asistencia

### Análisis y diseño

- Evaluación de alternativas tecnológicas.
- Análisis de requerimientos.
- Identificación de escenarios y casos límite.
- Consolidación de decisiones funcionales y técnicas.

### Implementación

- Consulta de patrones y buenas prácticas.
- Generación de ejemplos y fragmentos de código.
- Apoyo en la configuración de herramientas.
- Identificación y resolución de errores de compilación.
- Revisión de consideraciones de seguridad.

### Aseguramiento de calidad

- Definición de escenarios de pruebas.
- Generación asistida de pruebas unitarias.
- Simulación de dependencias externas.
- Identificación de posibles defectos.

## 4. Configuración de Claude Code

El repositorio incluye una configuración versionada para
establecer el contexto, las restricciones y las
responsabilidades de Claude Code.

| Archivo | Propósito |
|---|---|
| CLAUDE.md | Contexto y restricciones generales del proyecto. |
| .claude/rules/coding-standards.md | Estándares de código. |
| .claude/rules/security.md | Restricciones de seguridad. |
| .claude/rules/testing.md | Estándares de pruebas. |
| .claude/agents/backend-test-engineer.md | Definición del agente especializado en pruebas unitarias. |

El agente tiene un alcance limitado y no está autorizado
a modificar código productivo sin aprobación explícita.

## 5. Flujo de trabajo

1. Definición del objetivo.
2. Establecimiento del alcance y restricciones.
3. Análisis de la implementación existente.
4. Revisión del plan propuesto por la IA.
5. Aprobación humana.
6. Generación de pruebas unitarias.
7. Ejecución de validaciones.
8. Revisión de cambios.
9. Registro de resultados.
10. Commit realizado por la desarrolladora.

## 6. Registro de ejecución

### AI-001 — Pruebas unitarias del backend

- Herramienta: Claude Code.
- Agente: backend-test-engineer.
- Framework: Vitest.
- Objetivo: Validar las reglas de negocio del servicio
  de solicitudes de correo.
- Estado: Completado.

#### Resultados

| Escenario | Pruebas | Exitosas | Fallidas |
|---|---:|---:|---:|
| Creación de solicitudes | 6 | 6 | 0 |
| Listado de solicitudes | 3 | 3 | 0 |
| Detalle de solicitudes | 4 | 4 | 0 |
| Reintentos de envío | 10 | 10 | 0 |
| Total | 23 | 23 | 0 |

#### Validaciones ejecutadas

| Comando | Resultado |
|---|---|
| npm run typecheck | Exitoso |
| npm run typecheck:tests | Exitoso |
| npm run build | Exitoso |
| npm test | Exitoso |

#### Archivos creados o modificados

- backend/package.json
- backend/package-lock.json
- backend/vitest.config.ts
- backend/tsconfig.test.json
- backend/tests/unit/helpers/fixtures.ts
- backend/tests/unit/helpers/mocks.ts
- backend/tests/unit/application/services/request.service.test.ts

#### Consideraciones

- Las pruebas utilizan mocks tipados para las dependencias.
- No requieren una base de datos activa ni servicios externos.
- No se modificó el código productivo.
- No se identificaron defectos durante la ejecución.
- Se mantuvieron las restricciones arquitectónicas y de seguridad.
- Los cambios fueron revisados antes de incorporarse al repositorio.

#### Limitaciones y trabajo futuro

El alcance se limitó a pruebas unitarias del servicio de
solicitudes de correo.

Las pruebas de autenticación, controladores, middleware y
repositorios podrán incorporarse posteriormente.

La concurrencia a nivel de base de datos requiere pruebas
de integración con PostgreSQL. Las pruebas actuales validan
el comportamiento del servicio ante el resultado del
mecanismo de control de concurrencia, pero no el mecanismo
de bloqueo de la base de datos directamente.
## 7. Protección de información

No se autoriza el acceso a credenciales reales, secretos,
tokens de autenticación ni servicios productivos durante
la generación y ejecución de pruebas.

Las dependencias externas deben ser simuladas mediante mocks.

## 8. Responsabilidad

Las herramientas de IA se utilizan como asistentes de desarrollo.

La validación de requerimientos, aprobación de decisiones,
revisión de los cambios y responsabilidad sobre la entrega
corresponden a la desarrolladora.