import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Alert, AlertTitle, Snackbar } from "@mui/material";

import type { EmailStatus } from "../types/request.types";
import { formatRequestId } from "../../../shared/utils/formatters";

interface CreatedRequest {
  id: number;
  status: EmailStatus;
}

interface RequestListLocationState {
  createdRequest?: CreatedRequest;
}

export function RequestCreatedSnackbar() {
  const location = useLocation();

  const state = location.state as RequestListLocationState | null;
  const createdRequest = state?.createdRequest;
  const [open, setOpen] = useState(Boolean(createdRequest));

  if (!createdRequest) {
    return null;
  }

  const status = createdRequest.status;

  const severity =
    status === "ENVIADO"
      ? "success"
      : status === "ERROR"
        ? "warning"
        : "info";

  const message =
    status === "ENVIADO"
      ? "El envío del correo fue procesado correctamente."
      : status === "ERROR"
        ? "El correo no se pudo enviar. Puedes reintentarlo desde el detalle."
        : "El correo se encuentra pendiente de envío.";

  return (
    <Snackbar
      open={open}
      autoHideDuration={7000}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "center",
      }}
      onClose={(_, reason) => {
        if (reason !== "clickaway") {
          setOpen(false);
        }
      }}
    >
      <Alert
        severity={severity}
        onClose={() => setOpen(false)}
        sx={{
          width: "100%",
          maxWidth: 520,
          backgroundColor: "background.paper",
          borderRadius: "18px",
          boxShadow: "0 12px 36px #19201538",
        }}
      >
        <AlertTitle sx={{ fontWeight: 600 }}>
          Solicitud {formatRequestId(createdRequest.id)} guardada
        </AlertTitle>

        {message}
      </Alert>
    </Snackbar>
  );
}