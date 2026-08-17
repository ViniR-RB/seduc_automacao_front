import { z } from "zod";

import { sharedSchema } from "@/core/lib/shared.schema";

export const subjectSchema = sharedSchema.pick({ id: true }).extend({
  idExternal: z.number().int().positive(),
  name: z.string().trim().min(1),
});

export const subjectPayloadSchema = subjectSchema.pick({
  idExternal: true,
  name: true,
});

export type Subject = z.infer<typeof subjectSchema>;
export type SubjectPayload = z.infer<typeof subjectPayloadSchema>;
