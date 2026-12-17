import type { User } from "../entities/user.js";

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export interface UserRepository {
  create(data: CreateUserData): Promise<User>;

  findByEmail(email: string): Promise<User | null>;

  findById(id: number): Promise<User | null>;
}