import { z } from "zod";

import { sharedSchema } from "@/core/lib/shared.schema";

const lessonDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const classSubjectPublicationSchema = sharedSchema.extend({
  classSubjectId: z.string().uuid(),
  classSubjectScheduleId: z.string().uuid(),
  lessonDate: lessonDateSchema,
  lessonTypeId: z.string().uuid(),
  methodologyStrategy: z.string().trim(),
  observation: z.string().trim(),
  status: z.enum(["ENVIADA", "PENDENTE"]),
});

export const classSubjectPublicationPayloadSchema =
  classSubjectPublicationSchema.pick({
    classSubjectId: true,
    classSubjectScheduleId: true,
    lessonDate: true,
    lessonTypeId: true,
    methodologyStrategy: true,
    observation: true,
  });

export const classSubjectPublicationFormSchema =
  classSubjectPublicationPayloadSchema.omit({ classSubjectId: true });

export const classSubjectPublicationSummarySchema = z.object({
  pending: z.number().int().nonnegative(),
  sent: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});

export type ClassSubjectPublication = z.infer<
  typeof classSubjectPublicationSchema
>;
export type ClassSubjectPublicationForm = z.infer<
  typeof classSubjectPublicationFormSchema
>;
export type ClassSubjectPublicationPayload = z.infer<
  typeof classSubjectPublicationPayloadSchema
>;
export type ClassSubjectPublicationSummary = z.infer<
  typeof classSubjectPublicationSummarySchema
>;
