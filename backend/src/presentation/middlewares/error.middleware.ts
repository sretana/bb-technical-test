import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import {
  ApplicationError,
  type ApplicationErrorCode,
} from "../../application/errors/application.error.js";

import { logger } from "../../infrastructure/logging/logger.js";

const statusCodes: Record<ApplicationErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
};

export const errorMiddleware: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ApplicationError) {
    res.status(statusCodes[error.code]).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });

    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Los datos proporcionados no son válidos.",
        details: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
    });

    return;
  }

  if (
    error instanceof Error &&
    "type" in error
  ) {
    if (error.type === "entity.parse.failed") {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "El formato JSON no es válido.",
        },
      });

      return;
    }

    if (error.type === "entity.too.large") {
      res.status(413).json({
        error: {
          code: "PAYLOAD_TOO_LARGE",
          message: "La petición supera el tamaño permitido.",
        },
      });

      return;
    }
  }

  logger.error(
    {
      errorType:
        error instanceof Error ? error.name : "UnknownError",
      errorCode:
        error instanceof Error && "code" in error
          ? error.code
          : undefined,
    },
    "Unhandled application error"
  );

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Ocurrió un error inesperado.",
    },
  });
};