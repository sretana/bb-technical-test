import { beforeEach, describe, expect, it } from "vitest";
import { RequestService } from "../../../../src/application/services/request.service.js";
import { ApplicationError } from "../../../../src/application/errors/application.error.js";
import type { CreateRequestDto } from "../../../../src/application/dtos/request.dto.js";
import {
  createEmailServiceMock,
  createRequestRepositoryMock,
  type MockedEmailService,
  type MockedRequestRepository,
} from "../../helpers/mocks.js";
import { buildEmailLog, buildRequest } from "../../helpers/fixtures.js";

const USER_ID = 10;
const MAX_RETRIES = 3;

const VALID_CREATE_DTO: CreateRequestDto = {
  nombre: "  Juan Perez  ",
  correo: "  Juan.Perez@Example.com  ",
  asunto: "  Consulta sobre servicio  ",
  mensaje: "  Mensaje de prueba para la solicitud.  ",
};

describe("RequestService", () => {
  let repository: MockedRequestRepository;
  let emailService: MockedEmailService;
  let service: RequestService;

  beforeEach(() => {
    repository = createRequestRepositoryMock();
    emailService = createEmailServiceMock();
    service = new RequestService(
      repository,
      emailService,
      MAX_RETRIES
    );
  });

  describe("create", () => {
    it("normalizes input fields before persisting the request", async () => {
      const created = buildRequest({ emailStatus: "PENDING" });
      repository.create.mockResolvedValue(created);
      emailService.send.mockResolvedValue({
        success: true,
        httpStatusCode: 200,
        apiResponse: { success: true },
      });
      repository.completeEmailAttempt.mockResolvedValue(
        buildRequest({ emailStatus: "SENT" })
      );

      await service.create(USER_ID, VALID_CREATE_DTO);

      expect(repository.create).toHaveBeenCalledWith({
        userId: USER_ID,
        name: "Juan Perez",
        email: "juan.perez@example.com",
        subject: "Consulta sobre servicio",
        message: "Mensaje de prueba para la solicitud.",
      });
    });

    it("marks the request as SENT when the email provider succeeds", async () => {
      const created = buildRequest({ id: 42, emailStatus: "PENDING" });
      const completed = buildRequest({ id: 42, emailStatus: "SENT" });
      repository.create.mockResolvedValue(created);
      emailService.send.mockResolvedValue({
        success: true,
        httpStatusCode: 200,
        apiResponse: { success: true },
      });
      repository.completeEmailAttempt.mockResolvedValue(completed);

      const result = await service.create(USER_ID, VALID_CREATE_DTO);

      expect(repository.completeEmailAttempt).toHaveBeenCalledWith(
        created.id,
        created.userId,
        {
          status: "SENT",
          apiResponse: { success: true },
          httpStatusCode: 200,
        }
      );
      expect(result.estado_correo).toBe("ENVIADO");
      expect(result.id).toBe(42);
    });

    it("marks the request as ERROR when the email provider reports failure", async () => {
      const created = buildRequest({ id: 7, emailStatus: "PENDING" });
      const completed = buildRequest({ id: 7, emailStatus: "ERROR" });
      repository.create.mockResolvedValue(created);
      emailService.send.mockResolvedValue({
        success: false,
        httpStatusCode: 502,
        apiResponse: {
          success: false,
          code: "BAD_GATEWAY",
        },
      });
      repository.completeEmailAttempt.mockResolvedValue(completed);

      const result = await service.create(USER_ID, VALID_CREATE_DTO);

      expect(repository.completeEmailAttempt).toHaveBeenCalledWith(
        created.id,
        created.userId,
        {
          status: "ERROR",
          apiResponse: {
            success: false,
            code: "BAD_GATEWAY",
          },
          httpStatusCode: 502,
        }
      );
      expect(result.estado_correo).toBe("ERROR");
    });

    it("marks the request as ERROR with a null http status when the provider throws", async () => {
      const created = buildRequest({ id: 9, emailStatus: "PENDING" });
      repository.create.mockResolvedValue(created);
      emailService.send.mockRejectedValue(
        new Error("network unreachable")
      );
      repository.completeEmailAttempt.mockResolvedValue(
        buildRequest({ id: 9, emailStatus: "ERROR" })
      );

      await service.create(USER_ID, VALID_CREATE_DTO);

      expect(repository.completeEmailAttempt).toHaveBeenCalledWith(
        created.id,
        created.userId,
        {
          status: "ERROR",
          apiResponse: {
            success: false,
            code: "EMAIL_PROVIDER_ERROR",
            message: "Unexpected email provider error",
          },
          httpStatusCode: null,
        }
      );
    });

    it("sends a confirmation email derived from the persisted request", async () => {
      const created = buildRequest({
        id: 55,
        email: "destinatario@example.com",
      });
      repository.create.mockResolvedValue(created);
      emailService.send.mockResolvedValue({
        success: true,
        httpStatusCode: 200,
        apiResponse: { success: true },
      });
      repository.completeEmailAttempt.mockResolvedValue(
        buildRequest({ id: 55, emailStatus: "SENT" })
      );

      await service.create(USER_ID, VALID_CREATE_DTO);

      expect(emailService.send).toHaveBeenCalledWith({
        to: "destinatario@example.com",
        subject: "Confirmación de solicitud #55",
        body: expect.stringContaining("Número de solicitud: 55"),
      });
    });

    it("does not call the email provider when request persistence fails", async () => {
      repository.create.mockRejectedValue(
        new Error("database unavailable")
      );

      await expect(
        service.create(USER_ID, VALID_CREATE_DTO)
      ).rejects.toThrow("database unavailable");

      expect(emailService.send).not.toHaveBeenCalled();
      expect(repository.completeEmailAttempt).not.toHaveBeenCalled();
    });
  });

  describe("findAll", () => {
    it("delegates pagination parameters to the repository unchanged", async () => {
      repository.findAllByUserId.mockResolvedValue({
        data: [],
        total: 0,
      });

      await service.findAll(USER_ID, { page: 3, limit: 25 });

      expect(repository.findAllByUserId).toHaveBeenCalledWith(
        USER_ID,
        3,
        25
      );
    });

    it("maps repository results and echoes the requested page", async () => {
      const requests = [
        buildRequest({ id: 1 }),
        buildRequest({ id: 2, emailStatus: "ERROR" }),
      ];
      repository.findAllByUserId.mockResolvedValue({
        data: requests,
        total: 2,
      });

      const result = await service.findAll(USER_ID, {
        page: 1,
        limit: 10,
      });

      expect(result.page).toBe(1);
      expect(result.total).toBe(2);
      expect(result.data).toHaveLength(2);
      expect(result.data[0]?.id).toBe(1);
      expect(result.data[1]?.estado_correo).toBe("ERROR");
    });

    it("returns an empty list when the user has no requests", async () => {
      repository.findAllByUserId.mockResolvedValue({
        data: [],
        total: 0,
      });

      const result = await service.findAll(USER_ID, {
        page: 1,
        limit: 10,
      });

      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe("findById", () => {
    it("returns the request detail including its email log history", async () => {
      const request = buildRequest({ id: 3 });
      const logs = [
        buildEmailLog({ id: 1, requestId: 3 }),
        buildEmailLog({ id: 2, requestId: 3 }),
      ];
      repository.findDetailByIdAndUserId.mockResolvedValue({
        request,
        emailLogs: logs,
      });

      const result = await service.findById(USER_ID, 3);

      expect(repository.findDetailByIdAndUserId).toHaveBeenCalledWith(
        3,
        USER_ID
      );
      expect(result.id).toBe(3);
      expect(result.bitacora_correos).toHaveLength(2);
      expect(result.bitacora_correos[0]?.id).toBe(1);
    });

    it("returns an empty log list when no attempts were recorded yet", async () => {
      repository.findDetailByIdAndUserId.mockResolvedValue({
        request: buildRequest({ id: 4, emailStatus: "PENDING" }),
        emailLogs: [],
      });

      const result = await service.findById(USER_ID, 4);

      expect(result.bitacora_correos).toEqual([]);
    });

    it("throws NOT_FOUND when the request does not exist", async () => {
      repository.findDetailByIdAndUserId.mockResolvedValue(null);

      await expect(
        service.findById(USER_ID, 999)
      ).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });

    it("throws NOT_FOUND when the request belongs to another user", async () => {
      // Ownership (RN-050) is enforced by the repository query contract:
      // the service always scopes the lookup by userId, and the repository
      // returns null for requests that exist but belong to someone else.
      // This test verifies the service passes the correct userId and
      // surfaces the same NOT_FOUND error as a missing request, matching
      // the documented "ajeno -> 404" behavior.
      repository.findDetailByIdAndUserId.mockResolvedValue(null);

      await expect(
        service.findById(USER_ID, 123)
      ).rejects.toBeInstanceOf(ApplicationError);
      expect(repository.findDetailByIdAndUserId).toHaveBeenCalledWith(
        123,
        USER_ID
      );
    });
  });

  describe("retry", () => {
    describe("when claimRetry succeeds (service claimed the retry)", () => {
      it("processes the email and returns the updated request on success", async () => {
        const claimed = buildRequest({ id: 11, emailStatus: "PENDING" });
        repository.claimRetry.mockResolvedValue(claimed);
        emailService.send.mockResolvedValue({
          success: true,
          httpStatusCode: 200,
          apiResponse: { success: true },
        });
        repository.completeEmailAttempt.mockResolvedValue(
          buildRequest({ id: 11, emailStatus: "SENT" })
        );

        const result = await service.retry(USER_ID, 11);

        expect(repository.claimRetry).toHaveBeenCalledWith(
          11,
          USER_ID,
          MAX_RETRIES + 1
        );
        expect(emailService.send).toHaveBeenCalledTimes(1);
        expect(result.estado_correo).toBe("ENVIADO");
      });

      it("keeps the request as ERROR when the retried delivery also fails", async () => {
        const claimed = buildRequest({ id: 12, emailStatus: "PENDING" });
        repository.claimRetry.mockResolvedValue(claimed);
        emailService.send.mockResolvedValue({
          success: false,
          httpStatusCode: 500,
          apiResponse: { success: false, code: "SERVER_ERROR" },
        });
        repository.completeEmailAttempt.mockResolvedValue(
          buildRequest({ id: 12, emailStatus: "ERROR" })
        );

        const result = await service.retry(USER_ID, 12);

        expect(repository.completeEmailAttempt).toHaveBeenCalledWith(
          12,
          claimed.userId,
          {
            status: "ERROR",
            apiResponse: { success: false, code: "SERVER_ERROR" },
            httpStatusCode: 500,
          }
        );
        expect(result.estado_correo).toBe("ERROR");
      });
    });

    // The following scenarios cover how RequestService INTERPRETS a
    // rejected claim (claimRetry resolving to null) to produce a specific
    // error. They are service-level unit tests against a mocked
    // repository: they do NOT exercise real database locking/concurrency
    // (the `SELECT ... FOR UPDATE` claim described in the technical
    // design belongs to PostgresRequestRepository and would require a
    // separate integration test with a real database connection, which
    // is out of scope here).
    describe("when claimRetry is rejected (claim === null)", () => {
      it("throws NOT_FOUND when the request no longer exists", async () => {
        repository.claimRetry.mockResolvedValue(null);
        repository.findDetailByIdAndUserId.mockResolvedValue(null);

        await expect(
          service.retry(USER_ID, 999)
        ).rejects.toMatchObject({ code: "NOT_FOUND" });
        expect(emailService.send).not.toHaveBeenCalled();
      });

      it("throws CONFLICT when the email was already sent", async () => {
        repository.claimRetry.mockResolvedValue(null);
        repository.findDetailByIdAndUserId.mockResolvedValue({
          request: buildRequest({ emailStatus: "SENT" }),
          emailLogs: [buildEmailLog()],
        });

        await expect(
          service.retry(USER_ID, 1)
        ).rejects.toMatchObject({
          code: "CONFLICT",
          message: "El correo de esta solicitud ya fue enviado.",
        });
        expect(emailService.send).not.toHaveBeenCalled();
      });

      it("throws CONFLICT when a delivery attempt is already in progress", async () => {
        repository.claimRetry.mockResolvedValue(null);
        repository.findDetailByIdAndUserId.mockResolvedValue({
          request: buildRequest({ emailStatus: "PENDING" }),
          emailLogs: [],
        });

        await expect(
          service.retry(USER_ID, 1)
        ).rejects.toMatchObject({
          code: "CONFLICT",
          message: "El envío del correo se encuentra en proceso.",
        });
        expect(emailService.send).not.toHaveBeenCalled();
      });

      it("throws CONFLICT for the retry limit once the initial attempt plus every retry is consumed", async () => {
        // MAX_RETRIES = 3 => at most 1 initial attempt + 3 retries = 4
        // logged attempts are allowed. The initial send (create()) also
        // writes an email log, so it must be counted toward the limit.
        // Here 4 logs already exist (the initial attempt + 3 retries),
        // so the limit is reached.
        repository.claimRetry.mockResolvedValue(null);
        repository.findDetailByIdAndUserId.mockResolvedValue({
          request: buildRequest({ emailStatus: "ERROR" }),
          emailLogs: [
            buildEmailLog({ id: 1 }),
            buildEmailLog({ id: 2 }),
            buildEmailLog({ id: 3 }),
            buildEmailLog({ id: 4 }),
          ],
        });

        await expect(
          service.retry(USER_ID, 1)
        ).rejects.toMatchObject({
          code: "CONFLICT",
          message: "Se alcanzó el límite máximo de reintentos.",
        });
      });

      it("does not report the retry limit when attempts remain (boundary: 1 below the limit)", async () => {
        // 3 logs recorded (the initial attempt + 2 retries) with
        // MAX_RETRIES = 3: one retry attempt is still available
        // (3 < 1 + MAX_RETRIES), so the limit-specific CONFLICT must
        // NOT be thrown. claimRetry still returned null here to model
        // a concurrent retry losing the database-level claim race, so
        // the generic CONFLICT is the one expected instead.
        repository.claimRetry.mockResolvedValue(null);
        repository.findDetailByIdAndUserId.mockResolvedValue({
          request: buildRequest({ emailStatus: "ERROR" }),
          emailLogs: [
            buildEmailLog({ id: 1 }),
            buildEmailLog({ id: 2 }),
            buildEmailLog({ id: 3 }),
          ],
        });

        await expect(
          service.retry(USER_ID, 1)
        ).rejects.toMatchObject({
          code: "CONFLICT",
          message: "No fue posible iniciar el reintento.",
        });
      });

      it("throws a generic CONFLICT representing a lost concurrent-retry race", async () => {
        // Models two concurrent retry calls for the same request: the
        // database-level claim (SELECT ... FOR UPDATE, outside this
        // test's scope) is won by another call, so claimRetry resolves
        // to null here even though the request's own state (ERROR,
        // attempts below the limit) would otherwise allow a retry.
        repository.claimRetry.mockResolvedValue(null);
        repository.findDetailByIdAndUserId.mockResolvedValue({
          request: buildRequest({ emailStatus: "ERROR" }),
          emailLogs: [buildEmailLog()],
        });

        await expect(
          service.retry(USER_ID, 1)
        ).rejects.toMatchObject({
          code: "CONFLICT",
          message: "No fue posible iniciar el reintento.",
        });
        expect(emailService.send).not.toHaveBeenCalled();
      });
    });

    it("passes maxAttempts as maxRetries + 1 to claimRetry (initial attempt counted)", async () => {
      const zeroRetryService = new RequestService(
        repository,
        emailService,
        0
      );
      repository.claimRetry.mockResolvedValue(
        buildRequest({ id: 20 })
      );
      emailService.send.mockResolvedValue({
        success: true,
        httpStatusCode: 200,
        apiResponse: { success: true },
      });
      repository.completeEmailAttempt.mockResolvedValue(
        buildRequest({ id: 20, emailStatus: "SENT" })
      );

      await zeroRetryService.retry(USER_ID, 20);

      // With MAX_RETRIES = 0 the request only ever gets its initial
      // attempt; maxAttempts must still be 1 (1 + 0), not 0.
      expect(repository.claimRetry).toHaveBeenCalledWith(
        20,
        USER_ID,
        1
      );
    });

    it("scopes the retry claim to the requesting user", async () => {
      repository.claimRetry.mockResolvedValue(null);
      repository.findDetailByIdAndUserId.mockResolvedValue(null);

      await expect(
        service.retry(USER_ID, 456)
      ).rejects.toMatchObject({ code: "NOT_FOUND" });

      expect(repository.claimRetry).toHaveBeenCalledWith(
        456,
        USER_ID,
        MAX_RETRIES + 1
      );
      expect(
        repository.findDetailByIdAndUserId
      ).toHaveBeenCalledWith(456, USER_ID);
    });
  });
});
