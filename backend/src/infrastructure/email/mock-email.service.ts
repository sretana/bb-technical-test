import type {
  EmailService,
  SendEmailData,
  SendEmailResult,
} from "../../application/ports/email-service.js";

import { randomUUID } from "node:crypto";

export class MockEmailService implements EmailService {
  constructor(
    private readonly simulateSuccess: boolean
  ) {}

  async send(
    _data: SendEmailData
  ): Promise<SendEmailResult> {
    if (!this.simulateSuccess) {
      return {
        success: false,
        httpStatusCode: 503,
        apiResponse: {
          provider: "mock",
          simulated: true,
          success: false,
          message: "Simulated email delivery failure",
        },
      };
    }

    return {
      success: true,
      httpStatusCode: 200,
      apiResponse: {
        provider: "mock",
        simulated: true,
        success: true,
        messageId: randomUUID(),
        message: "Simulated email delivery successful",
      },
    };
  }
}