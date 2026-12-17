import { useEffect, useState } from "react";

import { requestService } from "../services/request.service";
import { ApiError } from "../../../shared/types/api-error";
import type { RequestRecord } from "../types/request.types";

export function useRequestList() {
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadRequests(): Promise<void> {
      try {
        const response = await requestService.list({
          page,
          limit,
        });

        if (!active) return;

        setRequests(response.data);
        setTotal(response.total);
        setError(null);
      } catch (error: unknown) {
        if (!active) return;

        setError(
          error instanceof ApiError
            ? error.message
            : "No fue posible cargar las solicitudes.",
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadRequests();

    return () => {
      active = false;
    };
  }, [page, limit, reloadKey]);

  function changePage(nextPage: number): void {
    if (nextPage === page) return;

    setIsLoading(true);
    setError(null);
    setPage(nextPage);
  }

  function changeLimit(nextLimit: number): void {
    if (nextLimit === limit) return;

    setIsLoading(true);
    setError(null);
    setPage(1);
    setLimit(nextLimit);
  }

  function reload(): void {
    setIsLoading(true);
    setError(null);
    setReloadKey((previous) => previous + 1);
  }

  return {
    requests,
    total,
    page,
    limit,
    isLoading,
    error,
    changePage,
    changeLimit,
    reload,
  };
}