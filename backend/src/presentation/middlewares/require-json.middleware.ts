import type { RequestHandler } from "express";
import { ApplicationError } from "../../application/errors/application.error.js";

export const requireJson: RequestHandler = (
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