import { z } from "zod";

import { sharedSchema } from "@/lib/shared.schema";

export const loginCredentialsSchema = z.object({
  email: z.string().trim().email("Informe um e-mail institucional válido."),
  password: z.string().min(6, "A senha deve ter ao menos 6 caracteres."),
});

export type LoginCredentials = z.infer<typeof loginCredentialsSchema>;

export const backendTokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type BackendTokens = z.infer<typeof backendTokensSchema>;

export const authenticatedUserSchema = sharedSchema
  .pick({ id: true, createdAt: true, updatedAt: true })
  .extend({
    name: z.string(),
    email: z.string().email(),
    role: z.string(),
  });

/** Dados seguros que podem compor a sessão do cliente. */
export type AuthenticatedUser = z.infer<typeof authenticatedUserSchema>;

const jwtPayloadSchema = z.object({
  exp: z.number().int().positive(),
});

export function getJwtExpiration(token: string) {
  const payload = token.split(".")[1];

  if (!payload) return null;

  try {
    const decoded = Buffer.from(payload, "base64url").toString("utf8");
    const result = jwtPayloadSchema.safeParse(JSON.parse(decoded));

    return result.success ? result.data.exp : null;
  } catch {
    return null;
  }
}
