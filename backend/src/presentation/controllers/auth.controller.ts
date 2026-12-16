import type { AuthService } from "../../application/services/auth.service.js";
import type { TokenService } from "../../application/ports/token-service.js";
import type { CsrfTokenService } from "../../infrastructure/security/csrf-token.service.js";
import type { AuthCookieOptions } from "../config/auth-cookie.options.js";
import { ApplicationError } from "../../application/errors/application.error.js";
import type {
  Request,
  Response,
  CookieOptions,
} from "express";
import {
  registerSchema,
  loginSchema,
} from "../schemas/auth.schema.js";

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
    private readonly csrfTokenService: CsrfTokenService,
    private readonly cookieOptions: AuthCookieOptions
  ) {}

  register = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const data = registerSchema.parse(req.body);

    const user = await this.authService.register(data);

    res.status(201).json(user);
  };

  login = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const data = loginSchema.parse(req.body);

    const result = await this.authService.login(data);

    const payload = this.tokenService.verifyAccessToken(
      result.accessToken
    );

    const csrfToken = this.csrfTokenService.generateCsrfToken(
      payload.sessionId
    );

    const options = this.getCookieOptions();

    res.cookie(
      this.cookieOptions.authCookieName,
      result.accessToken,
      {
        ...options,
        httpOnly: true,
      }
    );

    res.cookie(
      this.cookieOptions.csrfCookieName,
      csrfToken,
      {
        ...options,
        httpOnly: false,
      }
    );

    res.set("Cache-Control", "no-store");

    res.status(200).json(result.user);
  };

  me = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    if (!req.auth) {
      throw new ApplicationError(
        "UNAUTHORIZED",
        "Debes iniciar sesión."
      );
    }

    const user = await this.authService.getCurrentUser(
      req.auth.userId
    );

    res.set("Cache-Control", "no-store");

    res.status(200).json(user);
  };

  logout = (
    _req: Request,
    res: Response
  ): void => {
    const options: CookieOptions = {
      secure: this.cookieOptions.secure,
      sameSite: "strict",
      path: "/",
    };

    res.clearCookie(
      this.cookieOptions.authCookieName,
      {
        ...options,
        httpOnly: true,
      }
    );

    res.clearCookie(
      this.cookieOptions.csrfCookieName,
      {
        ...options,
        httpOnly: false,
      }
    );

    res.set("Cache-Control", "no-store");

    res.status(204).send();
  };

  private getCookieOptions(): CookieOptions {
    return {
      secure: this.cookieOptions.secure,
      sameSite: "strict",
      path: "/",
      maxAge:
        this.cookieOptions.expirationSeconds * 1000,
    };
  }
}