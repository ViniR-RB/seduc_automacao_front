import { z } from "zod";

import { sharedSchema } from "@/core/lib/shared.schema";

/** Dados de Escola que o frontend pode receber ou enviar ao backend. */
export const schoolSchema = sharedSchema.pick({ id: true }).extend({
  idExternal: z.number().int().positive(),
  name: z.string().trim().min(1),
});

export type School = z.infer<typeof schoolSchema>;

/** Dados públicos de Escola usados nos formulários e na interface. */
export const schoolPayloadSchema = schoolSchema.pick({
  idExternal: true,
  name: true,
});

export type SchoolPayload = z.infer<typeof schoolPayloadSchema>;
