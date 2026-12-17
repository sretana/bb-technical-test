import type { Pool } from "pg";
import { env } from "./env.js";
import { PostgresUserRepository } from "../infrastructure/repositories/postgres-user.repository.js";
import { PostgresRequestRepository } from "../infrastructure/repositories/postgres-request.repository.js";
import { BcryptPasswordHasher } from "../infrastructure/security/bcrypt-password-hasher.js";
import { JwtTokenService } from "../infrastructure/security/jwt-token.service.js";
import { CsrfTokenService } from "../infrastructure/security/csrf-token.service.js";
import { MockEmailService } from "../infrastructure/email/mock-email.service.js";
import type { EmailService } from "../application/ports/email-service.js";
import { AuthService } from "../application/services/auth.service.js";
import { RequestService } from "../application/services/request.service.js";
import { AuthController } from "../presentation/controllers/auth.controller.js";
import { RequestController } from "../presentation/controllers/request.controller.js";
import { createAuthMiddleware } from "../presentation/middlewares/auth.middleware.js";
import { createAuthRateLimiter } from "../presentation/middlewares/rate-limit.middleware.js";
import type { AuthCookieOptions } from "../presentation/config/auth-cookie.options.js";
import { HttpEmailService } from "../infrastructure/email/http-email.service.js";
import {
  createOriginMiddleware,
  createCsrfMiddleware,
} from "../presentation/middlewares/csrf.middleware.js";

export function createContainer(pool: Pool) {
  const userRepository = new PostgresUserRepository(pool);
  const requestRepository =
    new PostgresRequestRepository(pool);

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

  const emailService = createEmailService();

  const authService = new AuthService(
    userRepository,
    passwordHasher,
    tokenService
  );

  const requestService = new RequestService(
    requestRepository,
    emailService,
    env.MAIL_MAX_RETRIES
  );

  const cookieOptions: AuthCookieOptions = {
    authCookieName: env.AUTH_COOKIE_NAME,
    csrfCookieName: env.CSRF_COOKIE_NAME,
    secure: env.COOKIE_SECURE,
    expirationTime: env.JWT_EXPIRATION_SECONDS,
  };

  const authenticate = createAuthMiddleware(
    tokenService,
    cookieOptions.authCookieName
  );

  const validateOrigin = createOriginMiddleware(
    env.APP_ORIGIN
  );

  const validateCsrf = createCsrfMiddleware(
    csrfTokenService,
    cookieOptions.csrfCookieName
  );

  const authController = new AuthController(
    authService,
    tokenService,
    csrfTokenService,
    cookieOptions
  );

  const requestController = new RequestController(
    requestService
  );

  return {
    auth: {
      controller: authController,
      authenticate,
      validateOrigin,
      validateCsrf,

      rateLimiter: createAuthRateLimiter(
        env.AUTH_RATE_LIMIT_WINDOW_MS,
        env.AUTH_RATE_LIMIT_MAX
      ),
    },

    requests: {
      controller: requestController,
      authenticate,
      validateOrigin,
      validateCsrf,
    },
  };
}

function createEmailService(): EmailService {
  switch (env.MAIL_PROVIDER) {
    case "mock":
      return new MockEmailService(
        env.MAIL_MOCK_SUCCESS
      );

    case "http":
      return new HttpEmailService({
        url: env.MAIL_API_URL,
        apiKey: env.MAIL_API_KEY,
        authHeader: env.MAIL_API_AUTH_HEADER,
        authPrefix: env.MAIL_API_AUTH_PREFIX,
        timeoutMs: env.MAIL_API_TIMEOUT_MS,
      });
  }
}

export type Container = ReturnType<typeof createContainer>;