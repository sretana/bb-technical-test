import { z } from "zod";

export const requestLimits = {
  name: 150,
  email: 254,
  subject: 200,
  message: 5000,
} as const;

export const createRequestSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre del destinatario.")
    .max(
      requestLimits.name,
      "El nombre no puede superar los 150 caracteres.",
    ),

  correo: z
    .string()
    .trim()
    .min(1, "Ingresa el correo electrónico.")
    .max(
      requestLimits.email,
      "El correo no puede superar los 254 caracteres.",
    )
    .pipe(z.email("Ingresa un correo electrónico válido.")),

  asunto: z
    .string()
    .trim()
    .min(1, "Ingresa el asunto de la solicitud.")
    .max(
      requestLimits.subject,
      "El asunto no puede superar los 200 caracteres.",
    ),

  mensaje: z
    .string()
    .trim()
    .min(1, "Ingresa el mensaje de la solicitud.")
    .max(
      requestLimits.message,
      "El mensaje no puede superar los 5,000 caracteres.",
    ),
});

export type CreateRequestFormValues = z.infer<
  typeof createRequestSchema
>;