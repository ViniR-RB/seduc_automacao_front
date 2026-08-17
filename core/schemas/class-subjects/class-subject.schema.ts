import { z } from "zod";

import { commandOptionSchema } from "@/schemas/command-option.schema";

export const classSubjectPayloadSchema = z.object({
  academicYearId: z.string().uuid(),
  classroomId: z.string().uuid(),
  subjectId: z.string().uuid(),
});

export const classSubjectSchema = z.object({
  classSubjectId: z.string().uuid(),
});

export const classSubjectListItemSchema = z.object({
  academicYear: z.object({
    id: z.string().uuid(),
    name: z.string().trim().min(1),
  }),
  classroom: z.object({
    id: z.string().uuid(),
    name: z.string().trim().min(1),
  }),
  id: z.string().uuid(),
  schedules: z.array(
    z.object({
      dayOfWeekId: z.number().int().min(1).max(7),
      dayOfWeekName: z.string().trim().min(1),
      endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      id: z.string().uuid(),
      startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    }),
  ),
  subject: z.object({
    id: z.string().uuid(),
    name: z.string().trim().min(1),
  }),
});

export const classSubjectIdSchema = z.string().uuid();

export type ClassSubject = z.infer<typeof classSubjectSchema>;
export type ClassSubjectListItem = z.infer<typeof classSubjectListItemSchema>;
export type ClassSubjectPayload = z.infer<typeof classSubjectPayloadSchema>;

const scheduleDraftSchema = z
  .object({
    dayOfWeekId: z.number().int().min(1).max(7),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  })
  .refine(({ endTime, startTime }) => startTime < endTime, {
    message: "O início deve ser anterior ao fim.",
    path: ["endTime"],
  });

const subjectDraftSchema = z.object({
  idExternal: z.number().int().positive().optional(),
  name: z.string().trim().optional(),
});

const classSubjectWizardInputSchema = z
  .object({
    academicYear: commandOptionSchema.nullable(),
    classroom: commandOptionSchema.nullable(),
    school: commandOptionSchema.nullable(),
    schedules: z
      .array(scheduleDraftSchema)
      .min(1, "Inclua ao menos um horário."),
    newSubject: subjectDraftSchema,
    subject: commandOptionSchema.nullable(),
    subjectMode: z.enum(["existing", "new"]),
  })
  .superRefine(
    (
      { academicYear, classroom, newSubject, school, subject, subjectMode },
      context,
    ) => {
      if (!academicYear) {
        context.addIssue({
          code: "custom",
          message: "Selecione um ano letivo.",
          path: ["academicYear"],
        });
      }

      if (!school) {
        context.addIssue({
          code: "custom",
          message: "Selecione uma escola.",
          path: ["school"],
        });
      }

      if (!classroom) {
        context.addIssue({
          code: "custom",
          message: "Selecione uma turma.",
          path: ["classroom"],
        });
      }

      if (subjectMode === "existing" && !subject) {
        context.addIssue({
          code: "custom",
          message: "Selecione uma disciplina existente.",
          path: ["subject"],
        });
      }

      if (subjectMode === "new" && !newSubject.idExternal) {
        context.addIssue({
          code: "custom",
          message: "Informe um código externo positivo.",
          path: ["newSubject", "idExternal"],
        });
      }

      if (subjectMode === "new" && !newSubject.name?.trim()) {
        context.addIssue({
          code: "custom",
          message: "Informe o nome da disciplina.",
          path: ["newSubject", "name"],
        });
      }
    },
  );

export const classSubjectWizardSchema = classSubjectWizardInputSchema.transform(
  ({
    academicYear,
    classroom,
    newSubject,
    schedules,
    subject,
    subjectMode,
  }) => ({
    academicYearId: academicYear?.value ?? "",
    classroomId: classroom?.value ?? "",
    schedules,
    subject:
      subjectMode === "existing"
        ? { id: subject?.value ?? "", mode: "existing" as const }
        : {
            mode: "new" as const,
            payload: {
              idExternal: newSubject.idExternal ?? 0,
              name: newSubject.name?.trim() ?? "",
            },
          },
  }),
);

export type ClassSubjectWizardInput = z.input<typeof classSubjectWizardSchema>;
export type ClassSubjectWizardOutput = z.output<
  typeof classSubjectWizardSchema
>;
