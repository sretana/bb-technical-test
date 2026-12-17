# Testing Standards

## Framework

Use Vitest for backend unit testing.

## Test Organization

- Keep tests separate from production source files.
- Place unit tests under backend/tests/unit/.
- Use the .test.ts file extension.
- Group scenarios using describe blocks.
- Use descriptive test names in English.
- Follow the Arrange, Act, Assert pattern.

## Unit Test Requirements

- Tests must be deterministic and independent.
- Mock external dependencies.
- Do not require a running database.
- Do not require Docker.
- Do not send real emails.
- Do not perform real HTTP requests.
- Avoid unnecessary timers and delays.
- Reset mock state between tests.

## Test Quality

- Test observable behavior rather than implementation details.
- Cover successful operations and failure scenarios.
- Validate relevant business rules and boundary conditions.
- Verify important dependency interactions.
- Avoid duplicating production business logic inside tests.
- Do not write assertions that always pass.
- Do not skip failing tests to obtain successful results.

## Production Code

If a potential defect is discovered:

1. Identify the affected file and behavior.
2. Explain the expected and actual results.
3. Report the issue.
4. Request approval before modifying production code.

Do not change expected behavior solely to make tests pass.

## Validation

Run the following commands from the backend directory:

- npm run typecheck
- npm run build
- npm test

Report the actual results, including failures and warnings.
Do not claim that tests passed unless they were executed
successfully.