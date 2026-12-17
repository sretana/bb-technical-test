# Coding Standards

## General

- Use English for code, identifiers and technical naming.
- Use Spanish for user-facing messages.
- Follow existing project conventions.
- Prefer readability over unnecessary abstraction.
- Follow SOLID, DRY and KISS principles when applicable.
- Avoid introducing unnecessary dependencies.
- Do not perform unrelated refactoring.

## TypeScript

- Preserve strict type checking.
- Avoid explicit any.
- Use type-only imports when applicable.
- Respect the existing module resolution configuration.
- Use explicit types for public contracts when appropriate.
- Avoid unsafe type assertions.
- Preserve existing naming conventions.

## Architecture

- Respect the dependency direction between layers.
- Keep business logic within the appropriate layer.
- Depend on abstractions instead of concrete implementations.
- Avoid introducing infrastructure dependencies into the domain.
- Preserve existing dependency injection patterns.

## Documentation

- Write comments only when they explain non-obvious decisions.
- Do not add redundant comments.
- Keep documentation consistent with actual implementation.
- Do not document unimplemented functionality as completed.