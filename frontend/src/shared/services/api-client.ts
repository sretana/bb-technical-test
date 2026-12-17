import axios from "axios";
import { env } from "../../config/env";
import {
  ApiError,
  type ApiErrorResponse,
} from "../types/api-error";

export const apiClient = axios.create({
  baseURL: env.API_URL,
  timeout: env.API_TIMEOUT_MS,
  withCredentials: true,
  xsrfCookieName: env.CSRF_COOKIE_NAME,
  xsrfHeaderName: "X-CSRF-Token",
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      if (error.response) {
        const apiError = error.response.data?.error;

        return Promise.reject(
          new ApiError(
            apiError?.code ?? "HTTP_ERROR",
            apiError?.message ?? "No se pudo completar la solicitud.",
            error.response.status,
            apiError?.details ?? [],
          ),
        );
      }

      if (error.code === "ECONNABORTED" ||
          error.code === "ETIMEDOUT") {
        return Promise.reject(
          new ApiError(
            "TIMEOUT",
            "La solicitud superó el tiempo de espera.",
          ),
        );
      }

      return Promise.reject(
        new ApiError(
          "NETWORK_ERROR",
          "No fue posible conectar con el servidor.",
        ),
      );
    }

    return Promise.reject(
      new ApiError(
        "UNEXPECTED_ERROR",
        "Ocurrió un error inesperado.",
      ),
    );
  },
);