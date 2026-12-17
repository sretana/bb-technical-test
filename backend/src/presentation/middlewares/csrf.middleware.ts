import type { RequestHandler } from "express";
import { ApplicationError } from "../../application/errors/application.error.js";
import type { CsrfTokenService } from "../../infrastructure/security/csrf-token.service.js";

export function createOriginMiddleware(
  allowedOrigin: string
): RequestHandler {
  const expectedOrigin = new URL(allowedOrigin).origin;

  return (req, _res, next): void => {
    const origin = req.get("origin");

    if (origin !== expectedOrigin) {
      next(
        new ApplicationError(
          "FORBIDDEN",
          "El origen de la petición no está autorizado."
        )
      );

      return;
    }

    next();
  };
}

export function createCsrfMiddleware(
  csrfTokenService: CsrfTokenService,
  cookieName: string
): RequestHandler {
  return (req, _res, next): void => {
    const headerToken = req.get("X-CSRF-Token");
    const cookieToken: unknown = req.cookies?.[cookieName];

    if (
      !req.auth ||
      !headerToken ||
      typeof cookieToken !== "string" ||
      headerToken !== cookieToken ||
      !csrfTokenService.verifyCsrfToken(
        headerToken,
        req.auth.sessionId
      )
    ) {
      next(
        new ApplicationError(
          "FORBIDDEN",
          "El token de seguridad CSRF no es válido."
        )
      );

      return;
    }

    next();
  };
}