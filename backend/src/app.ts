import express, { type Express } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import cookieParser from "cookie-parser";
import type { Pool } from "pg";
import type { Container } from "./config/container.js";
import { logger } from "./infrastructure/logging/logger.js";
import { createHealthRouter } from "./presentation/routes/health.routes.js";
import { createAuthRouter } from "./presentation/routes/auth.routes.js";
import { errorMiddleware } from "./presentation/middlewares/error.middleware.js";
import { ApplicationError } from "./application/errors/application.error.js";
import { createRequestRouter } from "./presentation/routes/request.routes.js";

export function createApp(
  pool: Pool,
  container: Container
): Express {
  const app = express();

  app.disable("x-powered-by");

  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url === "/api/health",
      },
    })
  );

  app.use(helmet());

  app.use(express.json({ limit: "100kb" }));

  app.use(cookieParser());

  app.use("/api", createHealthRouter(pool));

  app.use(
    "/api/auth",
    createAuthRouter(container.auth)
  );

  app.use(
    "/api/solicitudes",
    createRequestRouter(container.requests)
  );

  app.use((_req, _res, next) => {
    next(
      new ApplicationError(
        "NOT_FOUND",
        "El recurso solicitado no existe."
      )
    );
  });

  app.use(errorMiddleware);

  return app;
}