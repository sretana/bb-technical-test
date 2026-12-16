import { rateLimit } from "express-rate-limit";

export function createAuthRateLimiter(
  windowMs: number,
  max: number
) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: "draft-7",
    legacyHeaders: false,

    message: {
      error: {
        code: "TOO_MANY_REQUESTS",
        message:
          "Demasiados intentos. Intenta nuevamente más tarde.",
      },
    },
  });
}