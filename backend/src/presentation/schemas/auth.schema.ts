import { z } from "zod";

const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .max(254, "El correo no puede superar los 254 caracteres.")
  .pipe(z.email("El correo electrónico no es válido."));

const passwordSchema = z.string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    {
      message: "La contraseña no puede superar los 72 bytes.",
    }
  );

export const registerSchema = z.strictObject({
  name: z.string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(150, "El nombre no puede superar los 150 caracteres."),

  email: emailSchema,

  password: passwordSchema,
});

export const loginSchema = z.strictObject({
  email: emailSchema,

  password: z.string()
    .min(1, "La contraseña es obligatoria.")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      {
        message: "La contraseña no puede superar los 72 bytes.",
      }
    ),
});