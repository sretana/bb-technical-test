# BB Technical Test

## Project Overview

A web application for managing email requests, developed
as part of a technical assessment for a Semi Senior
Programmer Analyst position.

The application supports user authentication, email request
registration, request history, status tracking and controlled
manual retries.

## Technology Stack

### Backend

- Node.js
- TypeScript
- Express
- PostgreSQL
- Zod
- Pino
- JWT authentication
- HttpOnly cookies and CSRF protection

### Frontend

- React
- TypeScript
- Vite
- Material UI

### Infrastructure

- Docker
- Docker Compose
- Nginx

## Architecture

The backend follows a layered architecture:

- Domain
- Application
- Infrastructure
- Presentation

Business logic must remain independent of HTTP, database
and external email provider implementations.

The frontend follows a feature-based architecture with
shared components and services.

## Project Documentation

The following documents describe the approved requirements
and technical decisions:

- docs/01-functional-analysis.md
- docs/02-technical-design.md
- docs/03-api-examples.md

The existing implementation and approved documentation
must be reviewed before proposing changes.

## AI Scope

Claude Code is authorized to assist with:

- Backend unit test implementation.
- Test data and mock generation.
- Identification of potential edge cases.
- Reporting of defects discovered during testing.

Claude Code must not modify production application code,
business rules, database schemas, frontend implementation
or infrastructure configuration without explicit approval.

## Working Guidelines

- Inspect existing files before making changes.
- Preserve architectural boundaries.
- Do not invent contracts, methods or business requirements.
- Follow the rules defined in .claude/rules/.
- Prefer small, focused and reviewable changes.
- Request approval before expanding the task scope.
- Do not create commits or push changes automatically.
- Report all modified files and validation results.

All AI-generated changes require human review and approval.