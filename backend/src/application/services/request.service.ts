import type {
  Request,
  EmailStatus,
} from "../../domain/entities/request.js";
import type {
  EmailLog,
} from "../../domain/entities/email-log.js";
import type {
  RequestRepository,
} from "../../domain/repositories/request.repository.js";
import type {
  EmailService,
  SendEmailResult,
} from "../ports/email-service.js";
import type {
  CreateRequestDto,
  PaginationDto,
  RequestResponse,
  RequestDetailResponse,
  PaginatedRequestsResponse,
  EmailStatusResponse,
  EmailLogResponse,
} from "../dtos/request.dto.js";
import { ApplicationError } from "../errors/application.error.js";

const EMAIL_STATUS_MAP: Record<
  EmailStatus,
  EmailStatusResponse
> = {
  PENDING: "PENDIENTE",
  SENT: "ENVIADO",
  ERROR: "ERROR",
};

export class RequestService {
  constructor(
    private readonly requestRepository: RequestRepository,
    private readonly emailService: EmailService,
    private readonly maxRetries: number
  ) {}

  async create(
    userId: number,
    data: CreateRequestDto
  ): Promise<RequestResponse> {
    const request = await this.requestRepository.create({
      userId,
      name: data.nombre.trim(),
      email: data.correo.trim().toLowerCase(),
      subject: data.asunto.trim(),
      message: data.mensaje.trim(),
    });

    const completedRequest =
      await this.processEmail(request);

    return this.mapToResponse(completedRequest);
  }

  async findAll(
    userId: number,
    pagination: PaginationDto
  ): Promise<PaginatedRequestsResponse> {
    const result =
      await this.requestRepository.findAllByUserId(
        userId,
        pagination.page,
        pagination.limit
      );

    return {
      data: result.data.map(
        (request) => this.mapToResponse(request)
      ),
      total: result.total,
      page: pagination.page,
    };
  }

  async findById(
    userId: number,
    id: number
  ): Promise<RequestDetailResponse> {
    const detail =
      await this.requestRepository.findDetailByIdAndUserId(
        id,
        userId
      );

    if (!detail) {
      throw this.requestNotFound();
    }

    return {
      ...this.mapToResponse(detail.request),
      bitacora_correos: detail.emailLogs.map(
        (log) => this.mapEmailLogToResponse(log)
      ),
    };
  }

  async retry(
    userId: number,
    id: number
  ): Promise<RequestResponse> {
    const maxAttempts = this.maxRetries + 1;

    const request =
      await this.requestRepository.claimRetry(
        id,
        userId,
        maxAttempts
      );

    if (!request) {
      await this.validateRetryFailure(userId, id);

      throw new ApplicationError(
        "CONFLICT",
        "No fue posible iniciar el reintento."
      );
    }

    const completedRequest =
      await this.processEmail(request);

    return this.mapToResponse(completedRequest);
  }

  private async processEmail(
    request: Request
  ): Promise<Request> {
    let result: SendEmailResult;

    try {
      result = await this.emailService.send({
        to: request.email,
        subject: `Confirmación de solicitud #${request.id}`,
        body: this.buildConfirmationMessage(request),
      });
    } catch {
      result = {
        success: false,
        httpStatusCode: null,
        apiResponse: {
          success: false,
          code: "EMAIL_PROVIDER_ERROR",
          message: "Unexpected email provider error",
        },
      };
    }

    return this.requestRepository.completeEmailAttempt(
      request.id,
      request.userId,
      {
        status: result.success ? "SENT" : "ERROR",
        apiResponse: result.apiResponse,
        httpStatusCode: result.httpStatusCode,
      }
    );
  }

  private async validateRetryFailure(
    userId: number,
    id: number
  ): Promise<void> {
    const detail =
      await this.requestRepository.findDetailByIdAndUserId(
        id,
        userId
      );

    if (!detail) {
      throw this.requestNotFound();
    }

    if (detail.request.emailStatus === "SENT") {
      throw new ApplicationError(
        "CONFLICT",
        "El correo de esta solicitud ya fue enviado."
      );
    }

    if (detail.request.emailStatus === "PENDING") {
      throw new ApplicationError(
        "CONFLICT",
        "El envío del correo se encuentra en proceso."
      );
    }

    if (detail.emailLogs.length >= this.maxRetries + 1) {
      throw new ApplicationError(
        "CONFLICT",
        "Se alcanzó el límite máximo de reintentos."
      );
    }
  }

  private buildConfirmationMessage(
    request: Request
  ): string {
    return [
      `Hola ${request.name},`,
      "",
      "Hemos recibido tu solicitud correctamente.",
      "",
      `Número de solicitud: ${request.id}`,
      `Asunto: ${request.subject}`,
      "",
      "Gracias por contactarnos.",
      "",
      "Equipo B&B",
    ].join("\n");
  }

  private requestNotFound(): ApplicationError {
    return new ApplicationError(
      "NOT_FOUND",
      "La solicitud no existe."
    );
  }

  private mapToResponse(
    request: Request
  ): RequestResponse {
    return {
      id: request.id,
      nombre: request.name,
      correo: request.email,
      asunto: request.subject,
      mensaje: request.message,
      estado_correo:
        EMAIL_STATUS_MAP[request.emailStatus],
      creado_en: request.createdAt,
    };
  }

  private mapEmailLogToResponse(
    log: EmailLog
  ): EmailLogResponse {
    return {
      id: log.id,
      solicitud_id: log.requestId,
      respuesta_api: log.apiResponse,
      codigo_http: log.httpStatusCode,
      fecha_envio: log.sentAt,
    };
  }
}