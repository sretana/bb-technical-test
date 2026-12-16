import type { Pool, QueryResultRow } from "pg";
import { ApplicationError } from "../../application/errors/application.error.js";
import type {
  Request,
  EmailStatus,
} from "../../domain/entities/request.js";
import type {
  EmailLog,
  JsonValue,
} from "../../domain/entities/email-log.js";
import type {
  RequestRepository,
  CreateRequestData,
  PaginatedRequests,
  RequestDetail,
  EmailAttemptResult,
} from "../../domain/repositories/request.repository.js";

interface RequestRow extends QueryResultRow {
  id: number;
  user_id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  email_status: EmailStatus;
  created_at: Date;
}

interface EmailLogRow extends QueryResultRow {
  id: number;
  request_id: number;
  api_response: JsonValue;
  http_status_code: number | null;
  sent_at: Date;
}

interface CountRow extends QueryResultRow {
  total: string;
}

export class PostgresRequestRepository
  implements RequestRepository
{
  constructor(private readonly pool: Pool) {}

  async create(data: CreateRequestData): Promise<Request> {
    const result = await this.pool.query<RequestRow>(
      `
        INSERT INTO requests (
          user_id,
          name,
          email,
          subject,
          message
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `,
      [
        data.userId,
        data.name,
        data.email,
        data.subject,
        data.message,
      ]
    );

    const row = result.rows[0];

    if (!row) {
      throw new Error("Request insertion returned no data");
    }

    return this.mapRequest(row);
  }

  async findAllByUserId(
    userId: number,
    page: number,
    limit: number
  ): Promise<PaginatedRequests> {
    const offset = (page - 1) * limit;

    const [requestsResult, countResult] = await Promise.all([
      this.pool.query<RequestRow>(
        `
          SELECT *
          FROM requests
          WHERE user_id = $1
          ORDER BY created_at DESC, id DESC
          LIMIT $2
          OFFSET $3
        `,
        [userId, limit, offset]
      ),

      this.pool.query<CountRow>(
        `
          SELECT COUNT(*) AS total
          FROM requests
          WHERE user_id = $1
        `,
        [userId]
      ),
    ]);

    return {
      data: requestsResult.rows.map(
        (row) => this.mapRequest(row)
      ),
      total: Number(countResult.rows[0]?.total ?? 0),
    };
  }

  async findByIdAndUserId(
    id: number,
    userId: number
  ): Promise<Request | null> {
    const result = await this.pool.query<RequestRow>(
      `
        SELECT *
        FROM requests
        WHERE id = $1
          AND user_id = $2
      `,
      [id, userId]
    );

    const row = result.rows[0];

    return row ? this.mapRequest(row) : null;
  }

  async findDetailByIdAndUserId(
    id: number,
    userId: number
  ): Promise<RequestDetail | null> {
    const request = await this.findByIdAndUserId(
      id,
      userId
    );

    if (!request) {
      return null;
    }

    const result = await this.pool.query<EmailLogRow>(
      `
        SELECT *
        FROM email_logs
        WHERE request_id = $1
        ORDER BY sent_at DESC, id DESC
      `,
      [id]
    );

    return {
      request,
      emailLogs: result.rows.map(
        (row) => this.mapEmailLog(row)
      ),
    };
  }

  async completeEmailAttempt(
    id: number,
    userId: number,
    result: EmailAttemptResult
  ): Promise<Request> {
    const client = await this.pool.connect();

    try {
      await client.query("BEGIN");

      const updateResult = await client.query<RequestRow>(
        `
          UPDATE requests
          SET email_status = $3
          WHERE id = $1
            AND user_id = $2
            AND email_status = 'PENDING'
          RETURNING *
        `,
        [id, userId, result.status]
      );

      const row = updateResult.rows[0];

      if (!row) {
        throw new ApplicationError(
          "CONFLICT",
          "No se pudo actualizar el estado de la solicitud."
        );
      }

      await client.query(
        `
          INSERT INTO email_logs (
            request_id,
            api_response,
            http_status_code
          )
          VALUES ($1, $2::jsonb, $3)
        `,
        [
          id,
          JSON.stringify(result.apiResponse),
          result.httpStatusCode,
        ]
      );

      await client.query("COMMIT");

      return this.mapRequest(row);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async claimRetry(
    id: number,
    userId: number,
    maxAttempts: number
  ): Promise<Request | null> {
    const result = await this.pool.query<RequestRow>(
      `
        UPDATE requests AS r
        SET email_status = 'PENDING'
        WHERE r.id = $1
          AND r.user_id = $2
          AND r.email_status = 'ERROR'
          AND (
            SELECT COUNT(*)
            FROM email_logs AS el
            WHERE el.request_id = r.id
          ) < $3
        RETURNING r.*
      `,
      [id, userId, maxAttempts]
    );

    const row = result.rows[0];

    return row ? this.mapRequest(row) : null;
  }

  private mapRequest(row: RequestRow): Request {
    return {
      id: row.id,
      userId: row.user_id,
      name: row.name,
      email: row.email,
      subject: row.subject,
      message: row.message,
      emailStatus: row.email_status,
      createdAt: row.created_at,
    };
  }

  private mapEmailLog(row: EmailLogRow): EmailLog {
    return {
      id: row.id,
      requestId: row.request_id,
      apiResponse: row.api_response,
      httpStatusCode: row.http_status_code,
      sentAt: row.sent_at,
    };
  }
}