import axios, { type AxiosInstance } from "axios";
import type {
  EmailService,
  SendEmailData,
  SendEmailResult,
} from "../../application/ports/email-service.js";
import type {
  JsonValue,
} from "../../domain/entities/email-log.js";

export interface HttpEmailOptions {
  readonly url: string;
  readonly apiKey: string;
  readonly authHeader: string;
  readonly authPrefix: string;
  readonly timeoutMs: number;
}

export class HttpEmailService implements EmailService {
  private readonly client: AxiosInstance;

  constructor(
    private readonly options: HttpEmailOptions
  ) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    if (options.apiKey) {
      headers[options.authHeader] = options.authPrefix
        ? `${options.authPrefix} ${options.apiKey}`
        : options.apiKey;
    }

    this.client = axios.create({
      timeout: options.timeoutMs,
      headers,
      maxRedirects: 0,
      maxContentLength: 1024 * 1024,
      validateStatus: () => true,
    });
  }

  async send(
    data: SendEmailData
  ): Promise<SendEmailResult> {
    try {
      const response = await this.client.post<unknown>(
        this.options.url,
        {
          to: [data.to],
          cc: [],
          bcc: [],
          subject: data.subject,
          body: data.body,
          priority: "normal",
          attachments: [],
          templateData: {
            companyName: "BYB",
            headerTitle: "Confirmación de solicitud",
          },
        }
      );

      return {
        success:
          response.status >= 200 &&
          response.status < 300,

        httpStatusCode: response.status,

        apiResponse: this.normalizeResponse(
          response.data
        ),
      };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          httpStatusCode:
            error.response?.status ?? null,

          apiResponse: {
            success: false,
            code: error.code ?? "EMAIL_HTTP_ERROR",
            message: this.getErrorMessage(error.code),
          },
        };
      }

      throw error;
    }
  }

  private normalizeResponse(
    data: unknown
  ): JsonValue {
    if (data === undefined || data === "") {
      return null;
    }

    const serialized = JSON.stringify(
      data,
      (key, value: unknown) => {
        const normalizedKey = key.toLowerCase();

        if (
          [
            "authorization",
            "apikey",
            "api_key",
            "token",
            "accesstoken",
            "access_token",
            "password",
            "secret",
          ].includes(normalizedKey)
        ) {
          return "[REDACTED]";
        }

        if (
          typeof value === "string" &&
          this.options.apiKey
        ) {
          return value.replaceAll(
            this.options.apiKey,
            "[REDACTED]"
          );
        }

        return value;
      }
    );

    if (serialized === undefined) {
      return null;
    }

    return JSON.parse(serialized) as JsonValue;
  }

  private getErrorMessage(
    code: string | undefined
  ): string {
    switch (code) {
      case "ECONNABORTED":
      case "ETIMEDOUT":
        return "Email provider request timed out";

      case "ECONNREFUSED":
        return "Email provider connection refused";

      case "ENOTFOUND":
        return "Email provider host not found";

      default:
        return "Email provider communication failed";
    }
  }
}