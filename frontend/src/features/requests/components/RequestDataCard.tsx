import { Box, Paper, Stack, Typography } from "@mui/material";

import { DetailField } from "./DetailField";
import type { RequestDetail } from "../types/request.types";
import { formatDateTime } from "../../../shared/utils/formatters";

interface RequestDataCardProps {
  request: RequestDetail;
}

export function RequestDataCard({
  request,
}: RequestDataCardProps) {
  return (
    <Paper
      elevation={1}
      sx={{
        p: 4,
        borderRadius: "24px",
      }}
    >
      <Stack spacing={2.5}>
        <Typography component="h2" variant="h4">
          Datos de la solicitud
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            gap: 1.5,
          }}
        >
          <DetailField label="Nombre">
            {request.nombre}
          </DetailField>

          <DetailField label="Correo electrónico">
            {request.correo}
          </DetailField>

          <DetailField label="Asunto">
            {request.asunto}
          </DetailField>

          <DetailField label="Fecha de registro">
            {formatDateTime(request.creado_en)}
          </DetailField>
        </Box>

        <DetailField label="Mensaje" highlighted>
          {request.mensaje}
        </DetailField>
      </Stack>
    </Paper>
  );
}