import type { Pool, QueryResult } from "pg";
import { ApplicationError } from "../../application/errors/application.error.js";
import type { User } from "../../domain/entities/user.js";
import type { CreateUserData, UserRepository } from "../../domain/repositories/user.repository.js";

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date;
}
 export class PostgresUserRepository implements UserRepository {
  constructor(private readonly pool: Pool) {}

  async create(data: CreateUserData): Promise<User> {
    try {
      const query = `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, password_hash, created_at
      `;
      const result: QueryResult<UserRow> = await this.pool.query(query, [data.name, data.email, data.passwordHash]);
      const userRow = result.rows[0];
      
      if (!userRow) {
        throw new Error("User creation failed");
      }

      return this.mapToDomain(userRow);
    } catch (error: unknown) {
        if(
            error instanceof Error &&
            "code" in error &&
            error.code === "23505" && // Unique violation error code in PostgreSQL
            "constraint" in error &&
            error.constraint === "uq_users_email"            
        ){
            throw new ApplicationError("CONFLICT", "Email already exists");
        }

        throw error;    
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    const query = `
      SELECT id, name, email, password_hash, created_at
      FROM users
      WHERE email = $1
    `;
    const result = await this.pool.query<UserRow>(query, [email]);
    return result.rows[0] ? this.mapToDomain(result.rows[0]) : null;
  }

  async findById(id: number): Promise<User | null> {
    const query = `
      SELECT id, name, email, password_hash, created_at
        FROM users
        WHERE id = $1
    `;
    const result = await this.pool.query<UserRow>(query, [id]);
    return result.rows[0] ? this.mapToDomain(result.rows[0]) : null;
  }

  private mapToDomain(row: UserRow): User {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      createdAt: row.created_at
    };
  }
}