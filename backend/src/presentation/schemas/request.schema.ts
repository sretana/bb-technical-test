import { z } from "zod";

export const createRequestSchema = z.strictObject({
  nombre: z.string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(150, "El nombre no puede superar los 150 caracteres."),

  correo: z.string()
    .trim()
    .toLowerCase()
    .max(254, "El correo no puede superar los 254 caracteres.")
    .pipe(z.email("El correo electrónico no es válido.")),

  asunto: z.string()
    .trim()
    .min(1, "El asunto es obligatorio.")
    .max(200, "El asunto no puede superar los 200 caracteres."),

  mensaje: z.string()
    .trim()
    .min(1, "El mensaje es obligatorio.")
    .max(5000, "El mensaje no puede superar los 5000 caracteres."),
});

export const paginationSchema = z.strictObject({
  page: z.coerce.number()
    .int()
    .min(1)
    .max(2147483647)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(100)
    .default(10),
});

export const requestIdSchema = z.strictObject({
  id: z.coerce.number()
    .int()
    .positive()
    .max(2147483647),
});