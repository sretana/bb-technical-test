import {
  Avatar,
  Box,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import type { EmailLog } from "../types/request.types";
import { colors } from "../../../shared/theme/colors";
import { fonts } from "../../../shared/theme/theme";
import { formatDateTime } from "../../../shared/utils/formatters";

import successIcon from "../../../assets/icons/attempt-success.svg";
import errorIcon from "../../../assets/icons/attempt-error.svg";
import chevronIcon from "../../../assets/icons/json-chevron.svg";

interface EmailLogCardProps {
  logs: EmailLog[];
}

export function EmailLogCard({ logs }: EmailLogCardProps) {
  return (
    <Paper
      elevation={1}
      sx={{
        p: 3.5,
        borderRadius: "24px",
        minWidth: 0,
      }}
    >
      <Stack spacing={2.5}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <Typography component="h2" variant="h4">
            Bitácora de correos
          </Typography>

          <Chip
            label={`${logs.length} ${logs.length === 1 ? "intento" : "intentos"}`}
            size="small"
            sx={{
              backgroundColor: colors.neutral.input,
              fontFamily: fonts.mono,
            }}
          />
        </Stack>

        {logs.length === 0 && (
          <Typography
            variant="body2"
            color="text.secondary"
          >
            Todavía no hay intentos registrados.
          </Typography>
        )}

        {logs.map((log, index) => {
          const successful =
            log.codigo_http !== null &&
            log.codigo_http >= 200 &&
            log.codigo_http < 300;

          const attemptNumber = logs.length - index;

          const statusColors = successful
            ? colors.status.success
            : colors.status.error;

          return (
            <Stack
              key={log.id}
              direction="row"
              spacing={1.5}
              sx={{ alignItems: "flex-start" }}
            >
              <Avatar
                variant="rounded"
                sx={{
                  width: 24,
                  height: 24,
                  mt: 1.5,
                  borderRadius: "8px",
                  backgroundColor: statusColors.main,
                }}
              >
                <Box
                  component="img"
                  src={successful ? successIcon : errorIcon}
                  alt=""
                  sx={{ width: 12, height: 12 }}
                />
              </Avatar>

              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  p: 2,
                  borderRadius: "16px",
                  backgroundColor: colors.neutral.background,
                }}
              >
                <Stack spacing={1}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600 }}
                      >
                        Intento {attemptNumber}
                      </Typography>

                      {attemptNumber === 1 && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Envío inicial
                        </Typography>
                      )}
                    </Box>

                    <Chip
                      size="small"
                      label={
                        log.codigo_http === null
                          ? "Sin respuesta HTTP"
                          : `HTTP ${log.codigo_http}`
                      }
                      sx={{
                        fontFamily: fonts.mono,
                        fontSize: 12,
                        color: statusColors.main,
                        backgroundColor: statusColors.background,
                        borderRadius: "8px",
                      }}
                    />
                  </Stack>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {formatDateTime(log.fecha_envio)}
                  </Typography>

                  <Box component="details">
                    <Box
                      component="summary"
                      sx={{
                        display: "flex",
                        gap: 1,
                        alignItems: "center",
                        cursor: "pointer",
                        color: colors.brand[700],
                        fontWeight: 600,
                        fontSize: 13,
                        listStyle: "none",

                        "&::-webkit-details-marker": {
                          display: "none",
                        },
                      }}
                    >
                      Ver respuesta JSON

                      <Box
                        component="img"
                        src={chevronIcon}
                        alt=""
                        sx={{ width: 12, height: 12 }}
                      />
                    </Box>

                    <Box
                      component="pre"
                      sx={{
                        mt: 1.5,
                        mb: 0,
                        p: 2,
                        maxHeight: 320,
                        overflow: "auto",
                        borderRadius: "12px",
                        backgroundColor: colors.brand[950],
                        color: colors.brand[200],
                        fontFamily: fonts.mono,
                        fontSize: 12,
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {JSON.stringify(log.respuesta_api, null, 2)}
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </Paper>
  );
}