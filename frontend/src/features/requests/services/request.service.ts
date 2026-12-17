import { apiClient } from "../../../shared/services/api-client";

import type {
  CreateRequest,
  RequestRecord,
  RequestDetail,
  RequestListParams,
  RequestListResponse,
} from "../types/request.types";

export const requestService = {
  async create(request: CreateRequest): Promise<RequestRecord> {
    const response = await apiClient.post<RequestRecord>(
      "/solicitudes",
      request,
    );

    return response.data;
  },

  async list(
    params: RequestListParams = { page: 1, limit: 10 },
  ): Promise<RequestListResponse> {
    const response = await apiClient.get<RequestListResponse>(
      "/solicitudes",
      { params },
    );

    return response.data;
  },

  async getById(id: string): Promise<RequestDetail> {
    const response = await apiClient.get<RequestDetail>(
      `/solicitudes/${encodeURIComponent(id)}`,
    );

    return response.data;
  },

  async retry(id: string): Promise<RequestRecord> {
    const response = await apiClient.post<RequestRecord>(
      `/solicitudes/${encodeURIComponent(id)}/retry`,
    );

    return response.data;
  },
};