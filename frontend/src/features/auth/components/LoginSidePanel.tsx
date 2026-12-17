import { Avatar, Box, Paper, Stack, Typography } from "@mui/material";

import { AuthSidePanel } from "./AuthSidePanel";
import { EmailStatusChip } from "../../requests/components/EmailStatusChip";
import type { EmailStatus } from "../../requests/types/request.types";
import { colors } from "../../../shared/theme/colors";

interface PreviewRequest {
  initials: string;
  subject: string;
  email: string;
  status: EmailStatus;
  avatarColor: string;
  avatarBackground: string;
  rotation: number;
  offset: number;
  top: number;
  opacity: number;
}

const previewRequests: PreviewRequest[] = [
  {
    initials: "LR",
    subject: "Seguimiento",
    email: "luis@ejemplo.com",
    status: "PENDIENTE",
    avatarColor: colors.status.info.main,
    avatarBackground: colors.status.info.background,
    rotation: -6,
    offset: -32,
    top: 0,
    opacity: 0.75,
  },
  {
    initials: "JP",
    subject: "Consulta de información",
    email: "juan@ejemplo.com",
    status: "ERROR",
    avatarColor: colors.status.error.main,
    avatarBackground: colors.status.error.background,
    rotation: 3,
    offset: 32,
    top: 84,
    opacity: 1,
  },
  {
    initials: "AL",
    subject: "Información",
    email: "ana@ejemplo.com",
    status: "ENVIADO",
    avatarColor: colors.brand[600],
    avatarBackground: colors.brand[100],
    rotation: -2,
    offset: -8,
    top: 168,
    opacity: 1,
  },
];

export function LoginSidePanel() {
  return (
    <AuthSidePanel
      title="Cada solicitud,"
      highlightedTitle="clara y a la vista."
      description="Registra solicitudes, revisa el estado del envío y reintenta en un clic cuando algo falla."
    >
      <Box
        aria-hidden="true"
        sx={{
          width: "100%",
          maxWidth: 380,
          height: 260,
          position: "relative",
        }}
      >
        {previewRequests.map((request) => (
          <Paper
            key={request.email}
            elevation={0}
            sx={{
              position: "absolute",
              top: `${request.top}px`,
              left: 0,
              right: 0,
              minHeight: 77,
              borderRadius: "20px",
              p: 2.5,
              transform: `translateX(${request.offset}px) rotate(${request.rotation}deg)`,
              opacity: request.opacity,
              boxShadow: "0 24px 25px #00000050",
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ alignItems: "center" }}
            >
              <Avatar
                variant="rounded"
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "12px",
                  color: request.avatarColor,
                  backgroundColor: request.avatarBackground,
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {request.initials}
              </Avatar>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  {request.subject}
                </Typography>

                <Typography
                  noWrap
                  variant="caption"
                  sx={{ color: "text.secondary" }}
                >
                  {request.email}
                </Typography>
              </Box>

              <EmailStatusChip status={request.status} />
            </Stack>
          </Paper>
        ))}
      </Box>
    </AuthSidePanel>
  );
}