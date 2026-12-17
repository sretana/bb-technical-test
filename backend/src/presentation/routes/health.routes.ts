import { Router } from "express";
import type { Pool } from "pg";
import { logger } from "../../infrastructure/logging/logger.js";

export function createHealthRouter(pool: Pool): Router {
  const router = Router();

  router.get("/health", async (_req, res): Promise<void> => {
    try {
      await pool.query("SELECT 1");

      res.status(200).json({
        status: "ok",
        db: "connected",
      });
    } catch (err) {
      logger.error({ err }, "Database health check failed");

      res.status(503).json({
        status: "error",
        db: "disconnected",
      });
    }
  });

  return router;
}