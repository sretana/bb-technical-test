import type {
  JsonValue,
} from "../../domain/entities/email-log.js";

export interface CreateRequestDto {
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
}

export interface PaginationDto {
  page: number;
  limit: number;
}

export type EmailStatusResponse =
  | "PENDIENTE"
  | "ENVIADO"
  | "ERROR";

export interface RequestResponse {
  id: number;
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
  estado_correo: EmailStatusResponse;
  creado_en: Date;
}

export interface EmailLogResponse {
  id: number;
  solicitud_id: number;
  respuesta_api: JsonValue;
  codigo_http: number | null;
  fecha_envio: Date;
}

export interface RequestDetailResponse
  extends RequestResponse {
  bitacora_correos: EmailLogResponse[];
}

export interface PaginatedRequestsResponse {
  data: RequestResponse[];
  total: number;
  page: number;
}