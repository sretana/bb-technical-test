import { Box, Chip } from "@mui/material";
import { colors } from "../../../shared/theme/colors";
import type { EmailStatus } from "../types/request.types";

interface EmailStatusChipProps {
  status: EmailStatus;
}

const statusConfig = {
  ENVIADO: {
    label: "Enviado",
    color: colors.status.success.main,
    background: colors.status.success.background,
  },

  PENDIENTE: {
    label: "Pendiente",
    color: colors.status.pending.main,
    background: colors.status.pending.background,
  },

  ERROR: {
    label: "Error",
    color: colors.status.error.main,
    background: colors.status.error.background,
  },
} satisfies Record<
  EmailStatus,
  {
    label: string;
    color: string;
    background: string;
  }
>;

export function EmailStatusChip({ status }: EmailStatusChipProps) {
  const config = statusConfig[status];

  return (
    <Chip
      label={
        <Box
          component="span"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
          }}
        >
          <Box
            component="span"
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: config.color,
            }}
          />

          {config.label}
        </Box>
      }
      sx={{
        backgroundColor: config.background,
        color: config.color,
        height: 30,
      }}
    />
  );
}