import { useState } from "react";
import { Outlet } from "react-router-dom";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { useAuth } from "../../features/auth/hooks/useAuth";
import { AppLogo } from "../components/AppLogo";
import { getInitials } from "../utils/get-initials";
import { ApiError } from "../types/api-error";
import { colors } from "../theme/colors";
import logoutIcon from "../../assets/icons/logout.svg";

export function AppLayout() {
  const { user, logout } = useAuth();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout(): Promise<void> {
    setIsLoggingOut(true);
    setError(null);

    try {
      await logout();
    } catch (error: unknown) {
      setError(
        error instanceof ApiError
          ? error.message
          : "No fue posible cerrar la sesión.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        px: { xs: 2, sm: 3 },
        pt: 1.75,
        pb: 4,
      }}
    >
      <Paper
        component="header"
        elevation={1}
        sx={{
          maxWidth: 1220,
          mx: "auto",
          minHeight: 64,
          borderRadius: "20px",
          px: 1.75,
          py: 1.25,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
          <AppLogo size={36} />

          <Typography sx={{ fontSize: 16, fontWeight: 600 }}>
            Gestión de solicitudes
          </Typography>
        </Stack>

        <Stack
        direction="row"
        spacing={1}
        sx={{
            alignItems: "center",
            backgroundColor: colors.neutral.background,
            borderRadius: "14px",
            p: 0.75,
            minWidth: 0,
        }}
        >
          <Avatar
            variant="rounded"
            sx={{
              width: 32,
              height: 32,
              borderRadius: "10px",
              backgroundColor: colors.brand[700],
              color: colors.gold[200],
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {getInitials(user?.name ?? "")}
          </Avatar>

          <Typography
            variant="body2"
            noWrap
            sx={{
                fontWeight: 600,
                maxWidth: 200,
                display: { xs: "none", sm: "block" },
            }}
            >
            {user?.name}
          </Typography>

          <Button
            onClick={handleLogout}
            disabled={isLoggingOut}
            startIcon={
              <Box
                component="img"
                src={logoutIcon}
                alt=""
                sx={{
                  width: 15,
                  height: 15,
                }}
              />
            }
            sx={{
              whiteSpace: "nowrap",
              minHeight: 32,
              px: 1.5,
              py: 0.5,
              borderRadius: "10px",
              backgroundColor: colors.neutral.surface,
              color: colors.neutral.textSecondary,
              fontSize: 13.5,
              boxShadow: "0 2px 4px #1920150F",

              "&:hover": {
                backgroundColor: colors.brand[50],
              },
            }}
          >
            {isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
          </Button>
        </Stack>
      </Paper>

      <Box
        component="main"
        sx={{
          maxWidth: 1156,
          mx: "auto",
          pt: { xs: 3, md: 5 },
        }}
      >
        {error && (
          <Alert
            severity="error"
            onClose={() => setError(null)}
            sx={{ mb: 3 }}
          >
            {error}
          </Alert>
        )}

        <Outlet />
      </Box>
    </Box>
  );
}