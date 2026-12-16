import pino, { type Logger } from 'pino';
import { env } from '../../config/env.js';

const REDACTED_PATHS = [
    "password",
    "*.password",
    "token",
    "*.token",
    "accessToken",
    "*.accessToken",
    "secret",
    "*.secret",
    "apiKey",
    "*.apiKey",
    "cookie",
    "*.cookie",
    "authorization",
    "*.authorization",
    "req.headers.authorization",
    "req.headers.cookie",
    "res.headers['set-cookie']",
    "req.body.password",
    "req.body.confirmPassword",
    "passwordHash",
    "*.passwordHash",
    "refreshToken",
    "*.refreshToken",
];

export const logger: Logger = pino({
    level: env.LOG_LEVEL,
    base: {
        service: "bb-technical-test-api",
        env: env.NODE_ENV,
    },
    timestamp: pino.stdTimeFunctions.epochTime,
    redact: {
        paths: REDACTED_PATHS,
        censor: "[REDACTED]",
    },
});