import {
  Router,
  type RequestHandler,
} from "express";

import type { RequestController } from "../controllers/request.controller.js";

import { requireJson } from "../middlewares/require-json.middleware.js";

interface RequestRouteDependencies {
  controller: RequestController;
  authenticate: RequestHandler;
  validateOrigin: RequestHandler;
  validateCsrf: RequestHandler;
}

export function createRequestRouter(
  dependencies: RequestRouteDependencies
): Router {
  const router = Router();

  const {
    controller,
    authenticate,
    validateOrigin,
    validateCsrf,
  } = dependencies;

  router.use(authenticate);

  router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  router.post(
    "/",
    validateOrigin,
    validateCsrf,
    requireJson,
    controller.create
  );

  router.get(
    "/",
    controller.findAll
  );

  router.get(
    "/:id",
    controller.findById
  );

  router.post(
    "/:id/retry",
    validateOrigin,
    validateCsrf,
    controller.retry
  );

  return router;
}