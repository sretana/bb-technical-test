import type { Server } from "node:http";
import { createApp } from "./app.js";
import { pool } from "./infrastructure/database/pool.js";
import { env } from "./config/env.js";
import { logger } from "./infrastructure/logging/logger.js";
import { createContainer } from "./config/container.js";

const HOST = "0.0.0.0";
const SHUTDOWN_TIMEOUT_MS = 10_000;

let isShuttingDown = false;

const container = createContainer(pool);
const app = createApp(pool, container);

const server: Server = app.listen(env.PORT, HOST, () => {
  logger.info(
    {
      host: HOST,
      port: env.PORT,
      env: env.NODE_ENV,
    },
    "Server started successfully"
  );
});

server.on("error", (err: NodeJS.ErrnoException) => {
  logger.fatal(
    {
      err,
      code: err.code,
      port: env.PORT,
    },
    "Failed to start HTTP server"
  );
  process.exit(1);
});

async function shutdown(signal: NodeJS.Signals): Promise<void> {
  if (isShuttingDown) {
    logger.warn({ signal }, "Shutdown already in progress, ignoring signal");
    return;
  }

  isShuttingDown = true;
  logger.info({ signal }, "Received shutdown signal, closing HTTP server...");

  const forceExitTimer = setTimeout(() => {
    logger.error(
      { timeoutMs: SHUTDOWN_TIMEOUT_MS },
      "Graceful shutdown timed out, forcing process exit"
    );
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  try {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });

    await pool.end();
    logger.info("Database pool closed gracefully");

    clearTimeout(forceExitTimer);
    logger.info("HTTP server closed gracefully");
    process.exit(0);
  } catch (err) {
    clearTimeout(forceExitTimer);
    logger.error({ err }, "Error occurred during graceful shutdown");
    process.exit(1);
  }
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});