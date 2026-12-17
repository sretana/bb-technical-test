import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";

import { BackToRequestsButton } from "../components/BackToRequestsButton";
import { RequestDetailHeader } from "../components/RequestDetailHeader";
import { RequestDataCard } from "../components/RequestDataCard";
import { EmailLogCard } from "../components/EmailLogCard";
import { RetryDialog } from "../components/RetryDialog";

import { requestService } from "../services/request.service";
import type { RequestDetail } from "../types/request.types";

import { ApiError } from "../../../shared/types/api-error";
import { env } from "../../../config/env";

interface RequestDetailContentProps {
  id: number;
}

interface RetryNotice {
  severity: "success" | "warning" | "error" | "info";
  message: string;
}

function RequestDetailContent({
  id,
}: RequestDetailContentProps) {
  const [request, setRequest] = useState<RequestDetail | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [isRetryDialogOpen, setIsRetryDialogOpen] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [notice, setNotice] = useState<RetryNotice | null>(null);

  useEffect(() => {
    let active = true;

    async function loadRequest(): Promise<void> {
      try {
        const result = await requestService.getById(id);

        if (!active) return;

        setRequest(result);
        setError(null);
      } catch (error: unknown) {
        if (!active) return;

        setRequest(null);

        setError(
          error instanceof ApiError
            ? error.message
            : "No fue posible cargar la solicitud.",
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadRequest();

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  function reload(): void {
    setIsLoading(true);
    setError(null);
    setReloadKey((previous) => previous + 1);
  }

  const retriesUsed = Math.max(
    0,
    (request?.bitacora_correos.length ?? 0) - 1,
  );

  const retriesRemaining = Math.max(
    0,
    env.MAX_EMAIL_RETRIES - retriesUsed,
  );

  const canRetry =
    request?.estado_correo === "ERROR" &&
    retriesRemaining > 0 &&
    !isRetrying &&
    !isLoading &&
    error === null;

  async function handleRetry(): Promise<void> {
    if (!canRetry) return;

    setIsRetrying(true);

    try {
      const result = await requestService.retry(id);

      if (result.estado_correo === "ENVIADO") {
        setNotice({
          severity: "success",
          message: "El reintento se procesó correctamente.",
        });
      } else if (result.estado_correo === "ERROR") {
        setNotice({
          severity: "warning",
          message: "El intento fue registrado, pero el correo no se pudo enviar.",
        });
      } else {
        setNotice({
          severity: "info",
          message: "El envío se encuentra pendiente.",
        });
      }
    } catch (error: unknown) {
      setNotice({
        severity: "error",
        message:
          error instanceof ApiError && error.status !== null
            ? error.message
            : "No fue posible confirmar el resultado del reintento.",
      });
    } finally {
      try {
        const updatedRequest = await requestService.getById(id);

        setRequest(updatedRequest);
        setError(null);
      } catch {
        setRequest(null);

        setError(
          "No fue posible actualizar el detalle. Consulta nuevamente el estado de la solicitud.",
        );
      }

      setIsRetrying(false);
      setIsRetryDialogOpen(false);
    }
  }

  return (
    <Stack spacing={2.5}>
      <BackToRequestsButton disabled={isRetrying} />

      {isLoading && (
        <Stack
          spacing={2.5}
          aria-label="Cargando solicitud"
          aria-busy="true"
        >
          <Skeleton
            variant="rounded"
            height={210}
            sx={{ borderRadius: "28px" }}
          />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "1.6fr 1fr",
              },
              gap: 2.5,
            }}
          >
            <Skeleton variant="rounded" height={360} />
            <Skeleton variant="rounded" height={320} />
          </Box>
        </Stack>
      )}

      {!isLoading && error && (
        <Paper
          elevation={1}
          sx={{ p: 4 }}
        >
          <Stack spacing={2}>
            <Typography component="h1" variant="h4">
              No pudimos cargar la solicitud
            </Typography>

            <Alert severity="error">
              {error}
            </Alert>

            <Button
              variant="contained"
              onClick={reload}
              sx={{ alignSelf: "flex-start" }}
            >
              Volver a intentar
            </Button>
          </Stack>
        </Paper>
      )}

      {!isLoading && !error && request && (
        <>
          <RequestDetailHeader
            request={request}
            retriesUsed={retriesUsed}
            canRetry={canRetry}
            onRetry={() => setIsRetryDialogOpen(true)}
            onRefresh={reload}
          />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "minmax(0, 1.6fr) minmax(0, 1fr)",
              },
              alignItems: "start",
              gap: 2.5,
            }}
          >
            <RequestDataCard request={request} />

            <EmailLogCard logs={request.bitacora_correos} />
          </Box>

          <RetryDialog
            open={isRetryDialogOpen}
            request={request}
            retriesRemaining={retriesRemaining}
            isRetrying={isRetrying}
            onClose={() => {
              if (!isRetrying) {
                setIsRetryDialogOpen(false);
              }
            }}
            onConfirm={() => void handleRetry()}
          />
        </>
      )}

      <Snackbar
        open={notice !== null}
        autoHideDuration={7000}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        onClose={(_, reason) => {
          if (reason !== "clickaway") {
            setNotice(null);
          }
        }}
      >
        <Alert
          severity={notice?.severity ?? "info"}
          onClose={() => setNotice(null)}
          sx={{
            borderRadius: "18px",
            backgroundColor: "background.paper",
            boxShadow: "0 12px 36px #19201538",
          }}
        >
          {notice?.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();

  const requestId = Number(id);

  if (
    !id ||
    !/^[1-9]\d*$/.test(id) ||
    !Number.isSafeInteger(requestId)
  ) {
    return (
      <Stack spacing={3}>
        <BackToRequestsButton />

        <Alert severity="error">
          El identificador de la solicitud no es válido.
        </Alert>
      </Stack>
    );
  }

  return (
    <RequestDetailContent
      key={requestId}
      id={requestId}
    />
  );
}