import {
  Avatar,
  Box,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { AuthSidePanel } from "./AuthSidePanel";
import { colors } from "../../../shared/theme/colors";

const registrationSteps = [
  {
    number: 3,
    title: "Da seguimiento",
    description: "Revisa cada envío y su bitácora",
    color: colors.status.pending.main,
    background: colors.status.pending.background,
    rotation: -6,
    offset: -32,
    top: 0,
    opacity: 0.75,
  },
  {
    number: 2,
    title: "Registra solicitudes",
    description: "Con correo de confirmación",
    color: colors.brand[600],
    background: colors.brand[100],
    rotation: 3,
    offset: 32,
    top: 84,
    opacity: 1,
  },
  {
    number: 1,
    title: "Crea tu cuenta",
    description: "Nombre, correo y contraseña",
    color: colors.gold[200],
    background: colors.brand[800],
    rotation: -2,
    offset: -8,
    top: 168,
    opacity: 1,
  },
];

export function RegisterSidePanel() {
  return (
    <AuthSidePanel
      title="Empieza en"
      highlightedTitle="tres pasos."
      description="Una cuenta para registrar, seguir y recuperar todas tus solicitudes."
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
        {registrationSteps.map((step) => (
          <Paper
            key={step.number}
            elevation={0}
            sx={{
              position: "absolute",
              top: `${step.top}px`,
              left: 0,
              right: 0,
              minHeight: 77,
              borderRadius: "20px",
              p: 2.5,
              transform: `translateX(${step.offset}px) rotate(${step.rotation}deg)`,
              opacity: step.opacity,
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
                  color: step.color,
                  backgroundColor: step.background,
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {step.number}
              </Avatar>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  {step.title}
                </Typography>

                <Typography
                  noWrap
                  variant="caption"
                  sx={{ color: "text.secondary" }}
                >
                  {step.description}
                </Typography>
              </Box>

              {step.number === 1 && (
                <Chip
                  label="Ahora"
                  sx={{
                    height: 30,
                    backgroundColor: colors.gold[300],
                    color: colors.brand[900],
                  }}
                />
              )}
            </Stack>
          </Paper>
        ))}
      </Box>
    </AuthSidePanel>
  );
}