import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Link as RouterLink,
  useLocation,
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
import { LoginSidePanel } from "../components/LoginSidePanel";
import { PasswordField } from "../components/PasswordField";
import { useAuth } from "../hooks/useAuth";

import {
  loginSchema,
  type LoginFormValues,
} from "../schemas/login.schema";

export function LoginPage() {
  const location = useLocation();

  const [registrationSuccess, setRegistrationSuccess] = useState(
    () => location.state?.registered === true,
  );

  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onSubmit",
  });

  async function onSubmit(values: LoginFormValues): Promise<void> {
    setServerError(null);
    setRegistrationSuccess(false);

    try {
      await login(values);
    } catch (error: unknown) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : "No fue posible iniciar sesión.",
      );
    }
  }

  return (
    <AuthLayout sidePanel={<LoginSidePanel />}>
      <Stack spacing={3}>
        <Box>
          <Typography
            variant="h2"
            component="h1"
            sx={{ mb: 1 }}
          >
            Hola de nuevo
          </Typography>

          <Typography sx={{ color: "text.secondary" }}>
            Inicia sesión para ver y gestionar tus solicitudes.
          </Typography>
        </Box>

        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          {registrationSuccess && (
            <Alert
              severity="success"
              onClose={() => setRegistrationSuccess(false)}
            >
              Tu cuenta fue creada correctamente. Ya puedes iniciar sesión.
            </Alert>
          )}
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
              name="email"
              control={control}
              render={({ field: { ref, ...field } }) => (
                <Stack spacing={1}>
                  <FormLabel htmlFor="login-email">
                    Correo electrónico
                  </FormLabel>

                  <TextField
                    {...field}
                    id="login-email"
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
                <PasswordField
                  {...field}
                  id="login-password"
                  label="Contraseña"
                  inputRef={ref}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  errorMessage={errors.password?.message}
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
              {isSubmitting ? "Iniciando sesión..." : "Iniciar sesión"}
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
          ¿No tienes cuenta?{" "}

          <Link
            component={RouterLink}
            to="/register"
            underline="always"
            sx={{ fontWeight: 700 }}
          >
            Regístrate
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}