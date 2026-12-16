import type { Pool } from "pg";

import { env } from "./env.js";

import { PostgresUserRepository } from "../infrastructure/repositories/postgres-user.repository.js";
import { BcryptPasswordHasher } from "../infrastructure/security/bcrypt-password-hasher.js";
import { JwtTokenService } from "../infrastructure/security/jwt-token.service.js";
import { CsrfTokenService } from "../infrastructure/security/csrf-token.service.js";

import { AuthService } from "../application/services/auth.service.js";

import { AuthController } from "../presentation/controllers/auth.controller.js";

import { createAuthMiddleware } from "../presentation/middlewares/auth.middleware.js";

import {
  createOriginMiddleware,
  createCsrfMiddleware,
} from "../presentation/middlewares/csrf.middleware.js";

import { createAuthRateLimiter } from "../presentation/middlewares/rate-limit.middleware.js";

import type { AuthCookieOptions } from "../presentation/config/auth-cookie.options.js";

export function createContainer(pool: Pool) {
  const userRepository = new PostgresUserRepository(pool);

  const passwordHasher = new BcryptPasswordHasher(
    env.BCRYPT_ROUNDS
  );

  const tokenService = new JwtTokenService({
    secret: env.JWT_SECRET,
    expirationTime: env.JWT_EXPIRATION_SECONDS,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });

  const csrfTokenService = new CsrfTokenService(
    env.CSRF_SECRET
  );

  const authService = new AuthService(
    userRepository,
    passwordHasher,
    tokenService
  );

  const cookieOptions: AuthCookieOptions = {
    authCookieName: env.AUTH_COOKIE_NAME,
    csrfCookieName: env.CSRF_COOKIE_NAME,
    secure: env.COOKIE_SECURE,
    expirationSeconds: env.JWT_EXPIRATION_SECONDS,
  };

  const authController = new AuthController(
    authService,
    tokenService,
    csrfTokenService,
    cookieOptions
  );

  return {
    auth: {
      controller: authController,

      authenticate: createAuthMiddleware(
        tokenService,
        cookieOptions.authCookieName
      ),

      validateOrigin: createOriginMiddleware(
        env.APP_ORIGIN
      ),

      validateCsrf: createCsrfMiddleware(
        csrfTokenService,
        cookieOptions.csrfCookieName
      ),

      rateLimiter: createAuthRateLimiter(
        env.AUTH_RATE_LIMIT_WINDOW_MS,
        env.AUTH_RATE_LIMIT_MAX
      ),
    },
  };
}

export type Container = ReturnType<typeof createContainer>;