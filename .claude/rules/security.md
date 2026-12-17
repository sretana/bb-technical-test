# Security Rules

## Sensitive Information

- Never read or expose actual environment secrets.
- Use .env.example as the configuration reference.
- Never include credentials, passwords, tokens or API keys
  in generated code, tests, documentation or output.
- Use fictional test data.
- Do not access external email services.
- Do not connect to production databases.

## Authentication and Authorization

- Preserve JWT authentication using HttpOnly cookies.
- Preserve CSRF protection.
- Do not bypass authentication or authorization.
- Preserve request ownership restrictions.
- Never weaken existing security controls to make tests pass.

## Repository Safety

- Do not execute destructive database operations.
- Do not delete existing project files.
- Do not modify Git history.
- Do not commit or push changes automatically.
- Do not execute commands unrelated to the assigned task.
- Request approval before performing operations outside
  the authorized scope.

## Dependencies

- Prefer existing project dependencies.
- Install additional dependencies only when explicitly
  authorized and required for the task.