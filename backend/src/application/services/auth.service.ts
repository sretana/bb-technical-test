import { randomUUID } from "node:crypto";
import type { User } from "../../domain/entities/user.js";
import type { UserRepository } from "../../domain/repositories/user.repository.js";
import type { PasswordHasher } from "../ports/password-hasher.js";
import type { TokenService } from "../ports/token-service.js";
import { ApplicationError } from "../errors/application.error.js";
import type {
  RegisterRequest,
  LoginRequest,
  UserResponse,
  AuthResult,
} from "../dtos/auth.dto.js";

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService
  ) {}

  async register(data: RegisterRequest): Promise<UserResponse> {
    const email = this.normalizeEmail(data.email);

    const existingUser =
      await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new ApplicationError(
        "CONFLICT",
        "El correo electrónico ya está registrado."
      );
    }

    const passwordHash =
      await this.passwordHasher.hash(data.password);

    const user = await this.userRepository.create({
      name: data.name.trim(),
      email,
      passwordHash,
    });

    return this.mapToResponse(user);
  }

  async login(data: LoginRequest): Promise<AuthResult> {
    const email = this.normalizeEmail(data.email);

    const user =
      await this.userRepository.findByEmail(email);

    if (!user) {
      throw this.invalidCredentials();
    }

    const isPasswordValid =
      await this.passwordHasher.compare(
        data.password,
        user.passwordHash
      );

    if (!isPasswordValid) {
      throw this.invalidCredentials();
    }

    const accessToken = this.tokenService.generateAccessToken({
      userId: user.id,
      sessionId: randomUUID(),
    });

    return {
      user: this.mapToResponse(user),
      accessToken,
    };
  }

  async getCurrentUser(userId: number): Promise<UserResponse> {
    const user =
      await this.userRepository.findById(userId);

    if (!user) {
      throw new ApplicationError(
        "UNAUTHORIZED",
        "La sesión es inválida o ha expirado."
      );
    }

    return this.mapToResponse(user);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private invalidCredentials(): ApplicationError {
    return new ApplicationError(
      "UNAUTHORIZED",
      "Correo electrónico o contraseña incorrectos."
    );
  }

  private mapToResponse(user: User): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }
}