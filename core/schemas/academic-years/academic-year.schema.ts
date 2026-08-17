import { z } from "zod";

import { sharedSchema } from "@/core/lib/shared.schema";

/** Ano letivo persistido e retornado pelo backend. */
export const academicYearSchema = sharedSchema.pick({ id: true }).extend({
  idExternal: z.number().int().positive(),
  name: z.string().trim().min(1),
});

/** Dados usados para criar um ano letivo. */
export const academicYearPayloadSchema = academicYearSchema.pick({
  idExternal: true,
  name: true,
});

/** Apenas o nome de um ano letivo pode ser alterado. */
export const updateAcademicYearPayloadSchema = academicYearSchema.pick({
  name: true,
});

export type AcademicYear = z.infer<typeof academicYearSchema>;
export type AcademicYearPayload = z.infer<typeof academicYearPayloadSchema>;
export type UpdateAcademicYearPayload = z.infer<
  typeof updateAcademicYearPayloadSchema
>;
