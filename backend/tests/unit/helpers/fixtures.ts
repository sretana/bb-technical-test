import type { Request } from "../../../src/domain/entities/request.js";
import type { EmailLog } from "../../../src/domain/entities/email-log.js";

/**
 * Builds a valid `Request` domain entity for tests, with sensible
 * defaults that can be overridden per scenario.
 */
export function buildRequest(
  overrides: Partial<Request> = {}
): Request {
  return {
    id: 1,
    userId: 10,
    name: "Juan Perez",
    email: "juan.perez@example.com",
    subject: "Consulta sobre servicio",
    message: "Mensaje de prueba para la solicitud.",
    emailStatus: "PENDING",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

/**
 * Builds a valid `EmailLog` domain entity for tests.
 */
export function buildEmailLog(
  overrides: Partial<EmailLog> = {}
): EmailLog {
  return {
    id: 1,
    requestId: 1,
    apiResponse: { success: true },
    httpStatusCode: 200,
    sentAt: new Date("2026-01-01T00:00:01.000Z"),
    ...overrides,
  };
}
