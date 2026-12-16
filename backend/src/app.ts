import express, { type Express } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import type { Pool } from "pg";

import { logger } from "./infrastructure/logging/logger.js";
import { createHealthRouter  } from "./presentation/routes/health.routes.js";

export function createApp(pool: Pool): Express {
  const app = express();

  app.disable("x-powered-by");

  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        // Evita llenar los logs con los checks periódicos de Docker / Nginx
        ignore: (req) => req.url === "/api/health",
      },
    })
  );

  app.use(helmet());
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", createHealthRouter(pool));

  return app;
}