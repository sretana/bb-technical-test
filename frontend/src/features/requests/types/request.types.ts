export type EmailStatus = "PENDIENTE" | "ENVIADO" | "ERROR";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface CreateRequest {
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
}

export interface RequestRecord {
  id: number;
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
  estado_correo: EmailStatus;
  creado_en: string;
}

export interface EmailLog {
  id: number;
  solicitud_id: number;
  respuesta_api: JsonValue;
  codigo_http: number | null;
  fecha_envio: string;
}

export interface RequestDetail extends RequestRecord {
  bitacora_correos: EmailLog[];
}

export interface RequestListParams {
  page: number;
  limit: number;
}

export interface RequestListResponse {
  data: RequestRecord[];
  total: number;
  page: number;
}