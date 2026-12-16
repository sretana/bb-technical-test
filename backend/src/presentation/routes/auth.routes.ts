import type { AuthController } from "../controllers/auth.controller.js";
import { ApplicationError } from "../../application/errors/application.error.js";
import {
  Router,
  type RequestHandler,
} from "express";

interface AuthRouteDependencies {
  controller: AuthController;
  authenticate: RequestHandler;
  validateOrigin: RequestHandler;
  validateCsrf: RequestHandler;
  rateLimiter: RequestHandler;
}

const requireJson: RequestHandler = (
  req,
  _res,
  next
): void => {
  if (!req.is("application/json")) {
    next(
      new ApplicationError(
        "VALIDATION_ERROR",
        "El contenido debe estar en formato JSON."
      )
    );

    return;
  }

  next();
};

export function createAuthRouter(
  dependencies: AuthRouteDependencies
): Router {
  const router = Router();

  const {
    controller,
    authenticate,
    validateOrigin,
    validateCsrf,
    rateLimiter,
  } = dependencies;

  router.post(
    "/register",
    rateLimiter,
    validateOrigin,
    requireJson,
    controller.register
  );

  router.post(
    "/login",
    rateLimiter,
    validateOrigin,
    requireJson,
    controller.login
  );

  router.get(
    "/me",
    authenticate,
    controller.me
  );

  router.post(
    "/logout",
    validateOrigin,
    authenticate,
    validateCsrf,
    controller.logout
  );

  return router;
}