import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { ApplicationError } from '../../application/errors/application.error.js';
import type { 
    TokenPayload,
    TokenService,
} from '../../application/ports/token-service.js';

export interface JwtTokenOptions {
    readonly secret: string;
    readonly expirationTime: number;
    readonly issuer: string;
    readonly audience: string;
}

const tokenPayloadSchema = z.object({
    userId: z.number().int().positive(),
    sessionId: z.string().uuid(),
    exp: z.number().int().positive(),
});

export class JwtTokenService implements TokenService {
    constructor(private readonly options: JwtTokenOptions) {}

    generateAccessToken(payload: TokenPayload): string {
        return jwt.sign(payload, this.options.secret, {
            algorithm: 'HS256',
            expiresIn: this.options.expirationTime,
            issuer: this.options.issuer,
            audience: this.options.audience,
        });
    }

    verifyAccessToken(token: string): TokenPayload {
        try {
            const decoded = jwt.verify(token, this.options.secret, {
                algorithms: ['HS256'],
                issuer: this.options.issuer,
                audience: this.options.audience,
            });
            const parsed = tokenPayloadSchema.parse(decoded);
            return parsed;
        } catch (error : unknown) {
             if (
                error instanceof jwt.JsonWebTokenError ||
                error instanceof z.ZodError
            ) {
                throw new ApplicationError(
                "UNAUTHORIZED",
                "La sesión es inválida o ha expirado."
                );
            }

            throw error;
        }
    }
}