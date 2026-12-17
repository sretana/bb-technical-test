import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Link as RouterLink,
  useNavigate,
} from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormLabel,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { AuthLayout } from "../../../shared/layouts/AuthLayout";
import { ApiError } from "../../../shared/types/api-error";
import { PasswordField } from "../components/PasswordField";
import { PasswordStrength } from "../components/PasswordStrength";
import { RegisterSidePanel } from "../components/RegisterSidePanel";
import { authService } from "../services/auth.service";

import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/register.schema";

export function RegisterPage() {
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<string | null>(
    null,
  );

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onSubmit",
  });

  async function onSubmit(
    values: RegisterFormValues,
  ): Promise<void> {
    setServerError(null);

    try {
      await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registered: true,
        },
      });
    } catch (error: unknown) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : "No fue posible crear la cuenta.",
      );
    }
  }

  return (
    <AuthLayout sidePanel={<RegisterSidePanel />}>
      <Stack spacing={3}>
        <Box>
          <Typography
            component="h1"
            variant="h2"
            sx={{ mb: 1 }}
          >
            Crea tu cuenta
          </Typography>

          <Typography sx={{ color: "text.secondary" }}>
            Te tomará menos de un minuto.
          </Typography>
        </Box>

        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <Stack spacing={2.25}>
            {serverError && (
              <Alert
                severity="error"
                onClose={() => setServerError(null)}
              >
                {serverError}
              </Alert>
            )}

            <Controller
              name="name"
              control={control}
              render={({ field: { ref, ...field } }) => (
                <Stack spacing={1}>
                  <FormLabel htmlFor="register-name">
                    Nombre completo
                  </FormLabel>

                  <TextField
                    {...field}
                    id="register-name"
                    inputRef={ref}
                    placeholder="Nombre y apellido"
                    autoComplete="name"
                    disabled={isSubmitting}
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                  />
                </Stack>
              )}
            />

            <Controller
              name="email"
              control={control}
              render={({ field: { ref, ...field } }) => (
                <Stack spacing={1}>
                  <FormLabel htmlFor="register-email">
                    Correo electrónico
                  </FormLabel>

                  <TextField
                    {...field}
                    id="register-email"
                    inputRef={ref}
                    type="email"
                    placeholder="correo@ejemplo.com"
                    autoComplete="email"
                    disabled={isSubmitting}
                    error={Boolean(errors.email)}
                    helperText={errors.email?.message}
                  />
                </Stack>
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field: { ref, ...field } }) => (
                <Stack spacing={1}>
                  <PasswordField
                    {...field}
                    id="register-password"
                    label="Contraseña"
                    inputRef={ref}
                    autoComplete="new-password"
                    disabled={isSubmitting}
                    errorMessage={errors.password?.message}
                  />

                  <PasswordStrength password={field.value} />
                </Stack>
              )}
            />

            <Controller
              name="confirmPassword"
              control={control}
              render={({ field: { ref, ...field } }) => (
                <PasswordField
                  {...field}
                  id="register-confirm-password"
                  label="Confirmar contraseña"
                  inputRef={ref}
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  errorMessage={errors.confirmPassword?.message}
                />
              )}
            />

            <Button
              type="submit"
              variant="contained"
              color="secondary"
              fullWidth
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : undefined
              }
              sx={{
                minHeight: 52,
                mt: 0.75,
              }}
            >
              {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
            </Button>
          </Stack>
        </Box>

        <Typography
          variant="body2"
          sx={{
            textAlign: "center",
            color: "text.secondary",
          }}
        >
          ¿Ya tienes cuenta?{" "}

          <Link
            component={RouterLink}
            to="/login"
            underline="always"
            sx={{ fontWeight: 700 }}
          >
            Inicia sesión
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}