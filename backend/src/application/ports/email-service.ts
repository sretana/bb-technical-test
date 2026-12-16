import type {
  JsonValue,
} from "../../domain/entities/email-log.js";

export interface SendEmailData {
  to: string;
  subject: string;
  body: string;
}

export interface SendEmailResult {
  success: boolean;
  httpStatusCode: number | null;
  apiResponse: JsonValue;
}

export interface EmailService {
  send(data: SendEmailData): Promise<SendEmailResult>;
}