import type { RequestService } from "../../application/services/request.service.js";
import { ApplicationError } from "../../application/errors/application.error.js";
import type {
  Request,
  Response,
} from "express";
import {
  createRequestSchema,
  paginationSchema,
  requestIdSchema,
} from "../schemas/request.schema.js";

export class RequestController {
  constructor(
    private readonly requestService: RequestService
  ) {}

  create = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const userId = this.getUserId(req);

    const data = createRequestSchema.parse(req.body);

    const result = await this.requestService.create(
      userId,
      data
    );

    res.location(`/api/solicitudes/${result.id}`);

    res.status(201).json(result);
  };

  findAll = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const userId = this.getUserId(req);

    const pagination = paginationSchema.parse(
      req.query
    );

    const result = await this.requestService.findAll(
      userId,
      pagination
    );

    res.status(200).json(result);
  };

  findById = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const userId = this.getUserId(req);

    const { id } = requestIdSchema.parse(req.params);

    const result = await this.requestService.findById(
      userId,
      id
    );

    res.status(200).json(result);
  };

  retry = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const userId = this.getUserId(req);

    const { id } = requestIdSchema.parse(req.params);

    const result = await this.requestService.retry(
      userId,
      id
    );

    res.status(200).json(result);
  };

  private getUserId(req: Request): number {
    if (!req.auth) {
      throw new ApplicationError(
        "UNAUTHORIZED",
        "Debes iniciar sesión."
      );
    }

    return req.auth.userId;
  }
}