import type {
  Request,
  EmailStatus,
} from "../entities/request.js";
import type {
  EmailLog,
  JsonValue,
} from "../entities/email-log.js";

export interface CreateRequestData {
  userId: number;
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface PaginatedRequests {
  data: Request[];
  total: number;
}

export interface RequestDetail {
  request: Request;
  emailLogs: EmailLog[];
}

export interface EmailAttemptResult {
  status: Exclude<EmailStatus, "PENDING">;
  apiResponse: JsonValue;
  httpStatusCode: number | null;
}

export interface RequestRepository {
  create(data: CreateRequestData): Promise<Request>;

  findAllByUserId(
    userId: number,
    page: number,
    limit: number
  ): Promise<PaginatedRequests>;

  findByIdAndUserId(
    id: number,
    userId: number
  ): Promise<Request | null>;

  findDetailByIdAndUserId(
    id: number,
    userId: number
  ): Promise<RequestDetail | null>;

  completeEmailAttempt(
    id: number,
    userId: number,
    result: EmailAttemptResult
  ): Promise<Request>;

  claimRetry(
    id: number,
    userId: number,
    maxAttempts: number
  ): Promise<Request | null>;
}