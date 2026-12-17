import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { BackToRequestsButton } from "../components/BackToRequestsButton";
import { RequestFormSection } from "../components/RequestFormSection";
import { RequestFormField } from "../components/RequestFormField";
import { requestService } from "../services/request.service";

import {
  createRequestSchema,
  requestLimits,
  type CreateRequestFormValues,
} from "../schemas/create-request.schema";

import { ApiError } from "../../../shared/types/api-error";
import { colors } from "../../../shared/theme/colors";

import infoIcon from "../../../assets/icons/info.svg";
import sendIcon from "../../../assets/icons/send.svg";

export function RequestCreatePage() {
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<string | null>(
    null,
  );

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<CreateRequestFormValues>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      nombre: "",
      correo: "",
      asunto: "",
      mensaje: "",
    },
    mode: "onSubmit",
  });

  async function onSubmit(
    values: CreateRequestFormValues,
  ): Promise<void> {
    setServerError(null);

    try {
      const request = await requestService.create(values);

      navigate("/solicitudes", {
        replace: true,
        state: {
          createdRequest: {
            id: request.id,
            status: request.estado_correo,
          },
        },
      });
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        if (error.status === null || error.status >= 500) {
          setServerError(
            "No fue posible confirmar el registro. Consulta tus solicitudes antes de volver a intentarlo.",
          );

          return;
        }

        setServerError(error.message);
        return;
      }

      setServerError(
        "Ocurrió un error al procesar la solicitud.",
      );
    }
  }

  return (
    <Stack
      spacing={3}
      sx={{
        maxWidth: 860,
        mx: "auto",
      }}
    >
      <BackToRequestsButton disabled={isSubmitting} />

      <Box>
        <Typography
          component="h1"
          variant="h1"
          sx={{ fontSize: "2.75rem" }}
        >
          Nueva solicitud
        </Typography>

        <Typography
          sx={{
            mt: 0.75,
            color: "text.secondary",
          }}
        >
          Completa los datos. Al registrarla, se procesará
          el correo de confirmación al destinatario.
        </Typography>
      </Box>

      <Paper
        component="form"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        elevation={0}
        sx={{
          borderRadius: "28px",
          overflow: "hidden",
          boxShadow:
            "0 18px 40px -18px #19201538, 0 2px 4px #1920150A",
        }}
      >
        {serverError && (
          <Box sx={{ px: 3, pt: 3 }}>
            <Alert
              severity="error"
              onClose={() => setServerError(null)}
            >
              {serverError}
            </Alert>
          </Box>
        )}

        <RequestFormSection
          number={1}
          title="Destinatario"
          description="¿A quién llegará la confirmación?"
        >
          <RequestFormField
            name="nombre"
            control={control}
            label="Nombre completo"
            placeholder="Nombre del destinatario"
            maxLength={requestLimits.name}
            disabled={isSubmitting}
          />

          <RequestFormField
            name="correo"
            control={control}
            label="Correo electrónico"
            placeholder="correo@ejemplo.com"
            type="email"
            maxLength={requestLimits.email}
            disabled={isSubmitting}
          />
        </RequestFormSection>

        <Divider sx={{ borderStyle: "dashed" }} />

        <RequestFormSection
          number={2}
          title="Contenido"
          description="El motivo y el detalle de la solicitud."
        >
          <RequestFormField
            name="asunto"
            control={control}
            label="Asunto"
            placeholder="Ej. Consulta de información"
            maxLength={requestLimits.subject}
            disabled={isSubmitting}
          />

          <RequestFormField
            name="mensaje"
            control={control}
            label="Mensaje"
            placeholder="Escribe el detalle de la solicitud…"
            maxLength={requestLimits.message}
            multiline
            showCounter
            disabled={isSubmitting}
          />
        </RequestFormSection>

        <Divider />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            justifyContent: "space-between",
            backgroundColor: "#FAF9F3",
            px: { xs: 3, md: 4.5 },
            py: 2.25,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center" }}
          >
            <Box
              component="img"
              src={infoIcon}
              alt=""
              sx={{ width: 16, height: 16 }}
            />

            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              Todos los campos son obligatorios.
            </Typography>
          </Stack>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
          >
            <Button
              type="button"
              disabled={isSubmitting}
              onClick={() => navigate("/solicitudes")}
              sx={{
                backgroundColor: colors.neutral.surface,
                color: colors.neutral.text,

                "&:hover": {
                  backgroundColor: colors.brand[50],
                },
              }}
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              variant="contained"
              color="secondary"
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <Box
                    component="img"
                    src={sendIcon}
                    alt=""
                    sx={{ width: 18, height: 18 }}
                  />
                )
              }
            >
              {isSubmitting
                ? "Registrando solicitud..."
                : "Registrar solicitud"}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}