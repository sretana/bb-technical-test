import type { AuthController } from "../controllers/auth.controller.js";
import { requireJson } from "../middlewares/require-json.middleware.js";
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