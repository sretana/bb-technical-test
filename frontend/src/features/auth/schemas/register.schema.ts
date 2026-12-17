import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Ingresa tu nombre completo.")
      .max(150, "El nombre no puede superar los 150 caracteres."),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Ingresa tu correo electrónico.")
      .max(254, "El correo no puede superar los 254 caracteres.")
      .pipe(z.email("Ingresa un correo electrónico válido.")),

    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "La contraseña no puede superar los 72 bytes.",
      ),

    confirmPassword: z
      .string()
      .min(1, "Confirma tu contraseña."),
  })
  .refine(
    ({ password, confirmPassword }) => password === confirmPassword,
    {
      message: "Las contraseñas no coinciden.",
      path: ["confirmPassword"],
    },
  );

export type RegisterFormValues = z.infer<typeof registerSchema>;