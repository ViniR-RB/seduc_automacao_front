import { z } from "zod";

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe um horário válido.");

export const classSubjectSchedulePayloadSchema = z
  .object({
    classSubjectId: z.string().uuid(),
    dayOfWeekId: z.number().int().min(1).max(7),
    endTime: timeSchema,
    startTime: timeSchema,
  })
  .refine(({ endTime, startTime }) => startTime < endTime, {
    message: "O horário de início deve ser anterior ao término.",
    path: ["endTime"],
  });

export type ClassSubjectSchedulePayload = z.infer<
  typeof classSubjectSchedulePayloadSchema
>;
