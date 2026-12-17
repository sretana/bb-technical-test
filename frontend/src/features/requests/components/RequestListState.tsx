import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";

import { colors } from "../../../shared/theme/colors";

import emptyIcon from "../../../assets/icons/empty.svg";
import errorIcon from "../../../assets/icons/load-error.svg";
import plusIcon from "../../../assets/icons/plus.svg";
import retryIcon from "../../../assets/icons/retry.svg";

interface RequestListStateProps {
  error: string | null;
  onRetry: () => void;
}

export function RequestListState({
  error,
  onRetry,
}: RequestListStateProps) {
  const hasError = error !== null;

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: "24px",
        minHeight: 427,
        p: 4,
        display: "grid",
        placeItems: "center",
      }}
    >
      <Stack
        spacing={3}
        sx={{
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            display: "grid",
            placeItems: "center",
            width: 96,
            height: 96,
            borderRadius: "30px",
            backgroundColor: hasError
              ? colors.status.error.background
              : colors.gold[100],
            boxShadow: hasError
              ? "12px 12px 0 #F6D6CE"
              : `12px 12px 0 ${colors.brand[100]}`,
            transform: "rotate(-6deg)",
            mb: 1,
          }}
        >
          <Box
            component="img"
            src={hasError ? errorIcon : emptyIcon}
            alt=""
            sx={{ width: 40, height: 40 }}
          />
        </Box>

        <Box>
          <Typography variant="h3" sx={{ mb: 1 }}>
            {hasError
              ? "No pudimos cargar la lista"
              : "Todavía no hay solicitudes"}
          </Typography>

          <Typography
            sx={{
              maxWidth: 420,
              color: "text.secondary",
            }}
          >
            {hasError
              ? error
              : "Registra tu primera solicitud y consulta aquí el estado del envío."}
          </Typography>
        </Box>

        {hasError ? (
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
            Volver a intentar
          </Button>
        ) : (
          <Button
            component={RouterLink}
            to="/solicitudes/nueva"
            variant="contained"
            color="secondary"
            startIcon={
              <Box
                component="img"
                src={plusIcon}
                alt=""
                sx={{ width: 18, height: 18 }}
              />
            }
          >
            Crear la primera
          </Button>
        )}
      </Stack>
    </Paper>
  );
}