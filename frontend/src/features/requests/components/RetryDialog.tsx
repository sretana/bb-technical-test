import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";

import { DetailField } from "./DetailField";
import type { RequestDetail } from "../types/request.types";

import { env } from "../../../config/env";
import { colors } from "../../../shared/theme/colors";
import { fonts } from "../../../shared/theme/theme";
import { formatRequestId } from "../../../shared/utils/formatters";

import retryLargeIcon from "../../../assets/icons/retry-large.svg";
import retryDarkIcon from "../../../assets/icons/retry-dark.svg";
import closeIcon from "../../../assets/icons/close.svg";

interface RetryDialogProps {
  open: boolean;
  request: RequestDetail;
  retriesRemaining: number;
  isRetrying: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function RetryDialog({
  open,
  request,
  retriesRemaining,
  isRetrying,
  onClose,
  onConfirm,
}: RetryDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isRetrying) {
          onClose();
        }
      }}
      aria-labelledby="retry-dialog-title"
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            borderRadius: "28px",
            overflow: "hidden",
            maxWidth: 460,
          },
        },
        backdrop: {
          sx: {
            backdropFilter: "blur(3px)",
          },
        },
      }}
    >
      <Box
        sx={{
          height: 112,
          position: "relative",
          display: "grid",
          placeItems: "center",
          backgroundColor: colors.gold[300],
        }}
      >
        <Avatar
          variant="rounded"
          sx={{
            width: 64,
            height: 64,
            borderRadius: "20px",
            backgroundColor: colors.brand[800],
            transform: "rotate(-8deg)",
            boxShadow: "0 8px 16px #19201550",
          }}
        >
          <Box
            component="img"
            src={retryLargeIcon}
            alt=""
            sx={{ width: 28, height: 28 }}
          />
        </Avatar>

        <IconButton
          aria-label="Cerrar"
          onClick={onClose}
          disabled={isRetrying}
          sx={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            borderRadius: "12px",
            backgroundColor: colors.gold[100],
          }}
        >
          <Box
            component="img"
            src={closeIcon}
            alt=""
            sx={{ width: 16, height: 16 }}
          />
        </IconButton>
      </Box>

      <DialogTitle
        id="retry-dialog-title"
        sx={{
          fontSize: 26,
          fontWeight: 700,
          px: 3.75,
          pt: 3,
          pb: 1,
        }}
      >
        Reintentar envío
      </DialogTitle>

      <DialogContent sx={{ px: 3.75, pb: 3.5 }}>
        <Stack spacing={2.5}>
          <Typography color="text.secondary">
            ¿Deseas reintentar el envío del correo de confirmación
            de esta solicitud?
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: 1.25,
            }}
          >
            <DetailField label="Solicitud">
              {formatRequestId(request.id)}
            </DetailField>

            <DetailField label="Destinatario">
              {request.correo}
            </DetailField>
          </Box>

          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              p: 1.75,
              borderRadius: "12px",
              backgroundColor: colors.neutral.background,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
            >
              Reintentos disponibles
            </Typography>

            <Typography
              sx={{
                fontFamily: fonts.mono,
                fontWeight: 500,
                fontSize: 14,
              }}
            >
              {retriesRemaining} de {env.MAX_EMAIL_RETRIES}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2}>
            <Button
              fullWidth
              onClick={onClose}
              disabled={isRetrying}
              sx={{ color: colors.neutral.text }}
            >
              Cancelar
            </Button>

            <Button
              fullWidth
              variant="contained"
              color="secondary"
              onClick={onConfirm}
              disabled={isRetrying || retriesRemaining === 0}
              startIcon={
                isRetrying ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <Box
                    component="img"
                    src={retryDarkIcon}
                    alt=""
                    sx={{ width: 18, height: 18 }}
                  />
                )
              }
            >
              {isRetrying ? "Reintentando..." : "Reintentar"}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}