export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface EmailLog {
  readonly id: number;
  readonly requestId: number;
  readonly apiResponse: JsonValue;
  readonly httpStatusCode: number | null;
  readonly sentAt: Date;
}