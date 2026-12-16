export type ApplicationErrorCode = 
| "VALIDATION_ERROR"
| "UNAUTHORIZED"
| "FORBIDDEN"
| "NOT_FOUND"
| "CONFLICT"
| "TOO_MANY_REQUESTS";

export class ApplicationError extends Error {
    constructor(
        public readonly code: ApplicationErrorCode,
        message: string
    ) {
        super(message);    
        this.name = "ApplicationError";
    }
}