import type { RequestHandler } from "express";
import { ApplicationError } from "../../application/errors/application.error.js";
import type {
  TokenPayload,
  TokenService,
} from "../../application/ports/token-service.js";

declare global {
  namespace Express {
    interface Request {
      auth?: TokenPayload;
    }
  }
}

export function createAuthMiddleware(
  tokenService: TokenService,
  cookieName: string
): RequestHandler {
  return (req, _res, next): void => {
    try {
      const token: unknown = req.cookies?.[cookieName];

      if (typeof token !== "string" || !token) {
        throw new ApplicationError(
          "UNAUTHORIZED",
          "Debes iniciar sesión."
        );
      }

      req.auth = tokenService.verifyAccessToken(token);

      next();
    } catch (error) {
      next(error);
    }
  };
}