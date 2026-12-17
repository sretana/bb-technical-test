export type EmailStatus =
  | "PENDING"
  | "SENT"
  | "ERROR";

export interface Request {
  readonly id: number;
  readonly userId: number;
  readonly name: string;
  readonly email: string;
  readonly subject: string;
  readonly message: string;
  readonly emailStatus: EmailStatus;
  readonly createdAt: Date;
}