import {
  Avatar,
  Box,
  Button,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { EmailStatusChip } from "./EmailStatusChip";
import type { RequestDetail } from "../types/request.types";

import { env } from "../../../config/env";
import { colors } from "../../../shared/theme/colors";
import { fonts } from "../../../shared/theme/theme";

import {
  formatDateTime,
  formatRequestId,
} from "../../../shared/utils/formatters";

import clockIcon from "../../../assets/icons/clock.svg";
import mailIcon from "../../../assets/icons/mail.svg";
import warningIcon from "../../../assets/icons/warning.svg";
import successIcon from "../../../assets/icons/success.svg";
import retryIcon from "../../../assets/icons/retry.svg";

interface RequestDetailHeaderProps {
  request: RequestDetail;
  retriesUsed: number;
  canRetry: boolean;
  onRetry: () => void;
  onRefresh: () => void;
}

export function RequestDetailHeader({
  request,
  retriesUsed,
  canRetry,
  onRetry,
  onRefresh,
}: RequestDetailHeaderProps) {
  const status = request.estado_correo;

  const retriesRemaining = Math.max(
    0,
    env.MAX_EMAIL_RETRIES - retriesUsed,
  );

  const statusConfig = {
    ERROR: {
      title: "El correo de confirmación no se pudo enviar",
      description:
        retriesRemaining > 0
          ? `Reintentos disponibles: ${retriesRemaining} de ${env.MAX_EMAIL_RETRIES}.`
          : "Se alcanzó el límite de reintentos.",
      background: colors.status.error.background,
      color: colors.status.error.main,
      icon: warningIcon,
    },
    ENVIADO: {
      title: "El correo de confirmación fue aceptado",
      description: "El envío ya fue procesado. No hay nada que reintentar.",
      background: colors.status.success.background,
      color: colors.status.success.main,
      icon: successIcon,
    },
    PENDIENTE: {
      title: "El correo de confirmación está pendiente",
      description: "Consulta nuevamente el estado del envío.",
      background: colors.status.pending.background,
      color: colors.status.pending.main,
      icon: clockIcon,
    },
  } as const;

  const config = statusConfig[status];

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: "28px",
        overflow: "hidden",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2.5}
        sx={{
          p: 4,
          alignItems: { xs: "flex-start", sm: "center" },
        }}
      >
        <Avatar
          variant="rounded"
          sx={{
            width: 84,
            height: 72,
            borderRadius: "22px",
            backgroundColor: colors.brand[800],
            color: colors.gold[200],
            fontFamily: fonts.mono,
            fontSize: 17,
            fontWeight: 500,
          }}
        >
          {formatRequestId(request.id)}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack
            direction="row"
            spacing={2}
            sx={{
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Typography
              component="h1"
              variant="h2"
              sx={{
                fontSize: 38,
                overflowWrap: "anywhere",
              }}
            >
              {request.asunto}
            </Typography>

            <EmailStatusChip status={status} />
          </Stack>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ mt: 1 }}
          >
            <Stack
              direction="row"
              spacing={0.75}
              sx={{ alignItems: "center" }}
            >
              <Box
                component="img"
                src={clockIcon}
                alt=""
                sx={{ width: 14, height: 14 }}
              />

              <Typography variant="caption" color="text.secondary">
                {formatDateTime(request.creado_en)}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={0.75}
              sx={{ alignItems: "center" }}
            >
              <Box
                component="img"
                src={mailIcon}
                alt=""
                sx={{ width: 14, height: 14 }}
              />

              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  overflowWrap: "anywhere",
                }}
              >
                {request.correo}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Stack>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          backgroundColor: config.background,
          borderTop: `1px solid ${colors.neutral.border}`,
          alignItems: {
            xs: "stretch",
            md: "center",
          },
          justifyContent: "space-between",
          px: 4,
          py: 2.25,
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: "center" }}
        >
          <Avatar
            variant="rounded"
            sx={{
              width: 40,
              height: 40,
              borderRadius: "12px",
              backgroundColor:
                status === "PENDIENTE"
                  ? colors.gold[200]
                  : config.color,
            }}
          >
            <Box
              component="img"
              src={config.icon}
              alt=""
              sx={{ width: 20, height: 20 }}
            />
          </Avatar>

          <Box>
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: 15.5,
              }}
            >
              {config.title}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {config.description}
            </Typography>
          </Box>
        </Stack>

        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center" }}
          >
            <Stack
              direction="row"
              spacing={0.5}
              aria-hidden="true"
            >
              {Array.from(
                { length: env.MAX_EMAIL_RETRIES },
                (_, index) => (
                  <Box
                    key={index}
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "4px",
                      backgroundColor:
                        index < retriesUsed
                          ? colors.brand[700]
                          : colors.neutral.surface,
                    }}
                  />
                ),
              )}
            </Stack>

            <Typography variant="caption">
              {retriesUsed} de {env.MAX_EMAIL_RETRIES} reintentos
            </Typography>
          </Stack>

          {canRetry && (
            <Button
              variant="contained"
              color="primary"
              onClick={onRetry}
              startIcon={
                <Box
                  component="img"
                  src={retryIcon}
                  alt=""
                  sx={{ width: 18, height: 18 }}
                />
              }
            >
              Reintentar envío
            </Button>
          )}

          {status === "PENDIENTE" && (
            <Button
              variant="contained"
              color="primary"
              onClick={onRefresh}
            >
              Actualizar estado
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}