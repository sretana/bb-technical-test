import { vi } from "vitest";
import type { Mock } from "vitest";
import type {
  RequestRepository,
} from "../../../src/domain/repositories/request.repository.js";
import type {
  EmailService,
} from "../../../src/application/ports/email-service.js";

export type MockedRequestRepository = {
  [K in keyof RequestRepository]: Mock;
};

export type MockedEmailService = {
  [K in keyof EmailService]: Mock;
};

/**
 * Creates a fully mocked `RequestRepository`. Every method is a
 * `vi.fn()`, so tests control return values per scenario and can
 * assert on call arguments without touching a real database.
 */
export function createRequestRepositoryMock(): MockedRequestRepository {
  const repository: RequestRepository = {
    create: vi.fn(),
    findAllByUserId: vi.fn(),
    findByIdAndUserId: vi.fn(),
    findDetailByIdAndUserId: vi.fn(),
    completeEmailAttempt: vi.fn(),
    claimRetry: vi.fn(),
  };

  return repository as MockedRequestRepository;
}

/**
 * Creates a fully mocked `EmailService`. Never performs real HTTP
 * requests or sends real emails.
 */
export function createEmailServiceMock(): MockedEmailService {
  const emailService: EmailService = {
    send: vi.fn(),
  };

  return emailService as MockedEmailService;
}
