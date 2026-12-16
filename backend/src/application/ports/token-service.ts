export interface TokenPayload {
    userId: number;
    sessionId: string;
}

export interface TokenService {
    generateAccessToken(payload: TokenPayload): string;
    verifyAccessToken(token: string): TokenPayload;
}