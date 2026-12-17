import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export class CsrfTokenService {
  constructor(private readonly secret: string) {}

  generateCsrfToken(sessionId: string): string {
    const nonce = randomBytes(32).toString("hex");
    const signature = this.sign(sessionId, nonce);

    return `${nonce}.${signature}`;
  }

  verifyCsrfToken(token: string, sessionId: string): boolean {
    const parts = token.split(".");

    if (parts.length !== 2) {
      return false;
    }

    const [nonce, signature] = parts;

    if (
      !nonce ||
      !signature ||
      !/^[a-f0-9]{64}$/.test(nonce) ||
      !/^[a-f0-9]{64}$/.test(signature)
    ) {
      return false;
    }

    const expectedSignature = this.sign(sessionId, nonce);

    return timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(expectedSignature, "hex")
    );
  }

  private sign(sessionId: string, nonce: string): string {
    return createHmac("sha256", this.secret)
      .update(`${sessionId}:${nonce}`)
      .digest("hex");
  }
}