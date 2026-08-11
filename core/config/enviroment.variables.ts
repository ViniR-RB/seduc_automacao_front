import "server-only";

import { z } from "zod";

const environmentBooleanSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

const environmentSchema = z.object({
  NEXT_AUTH_SECRET: z
    .string()
    .min(32, "NEXT_AUTH_SECRET deve ter ao menos 32 caracteres."),
  NEXT_API_URL: z.string().url("NEXT_API_URL deve ser uma URL válida."),
  NEXT_ACESS_TOKEN_EXPIRES_IN_SECONDS: z.coerce.number().int().positive(),
  NEXT_REFRESH_TOKEN_EXPIRES_IN_SECONDS: z.coerce.number().int().positive(),
  NEXT_HTTP_LOG_REQUEST: environmentBooleanSchema,
  NEXT_HTTP_LOG_RESPONSE: environmentBooleanSchema,
  NEXT_HTTP_LOG_ERROR: environmentBooleanSchema,
});

/** Variáveis privadas, validadas exclusivamente durante a execução no servidor. */
export const env = environmentSchema.parse({
  NEXT_AUTH_SECRET: process.env.NEXT_AUTH_SECRET,
  NEXT_API_URL: process.env.NEXT_API_URL,
  NEXT_ACESS_TOKEN_EXPIRES_IN_SECONDS:
    process.env.NEXT_ACESS_TOKEN_EXPIRES_IN_SECONDS,
  NEXT_REFRESH_TOKEN_EXPIRES_IN_SECONDS:
    process.env.NEXT_REFRESH_TOKEN_EXPIRES_IN_SECONDS,
  NEXT_HTTP_LOG_REQUEST: process.env.NEXT_HTTP_LOG_REQUEST,
  NEXT_HTTP_LOG_RESPONSE: process.env.NEXT_HTTP_LOG_RESPONSE,
  NEXT_HTTP_LOG_ERROR: process.env.NEXT_HTTP_LOG_ERROR,
});
