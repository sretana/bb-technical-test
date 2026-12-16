export interface AuthCookieOptions {
  readonly authCookieName: string;
  readonly csrfCookieName: string;
  readonly secure: boolean;
  readonly expirationSeconds: number;
}