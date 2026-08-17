import { z } from "zod";

import { sharedSchema } from "@/core/lib/shared.schema";
import { commandOptionSchema } from "@/schemas/command-option.schema";

/** Turma persistida recebida do backend. */
export const classroomSchema = sharedSchema.extend({
  idExternal: z.number().int().positive(),
  name: z.string().trim().min(1),
  schoolId: z.string().uuid(),
  schoolName: z.string().trim().min(1),
});

export type Classroom = z.infer<typeof classroomSchema>;

/** Dados do formulário de cadastro antes da transformação para a API. */
export const createClassroomInputSchema = classroomSchema
  .pick({ idExternal: true, name: true })
  .extend({
    schoolId: commandOptionSchema
      .nullable()
      .refine((value) => value !== null, "Selecione uma escola."),
  });

/** Converte a opção selecionada em seu identificador para a API. */
export const createClassroomPayloadSchema =
  createClassroomInputSchema.transform(({ schoolId, ...classroom }) => ({
    ...classroom,
    schoolId: schoolId?.value ?? "",
  }));

export type CreateClassroomInput = z.input<typeof createClassroomPayloadSchema>;
export type CreateClassroomPayload = z.output<
  typeof createClassroomPayloadSchema
>;

/** O código externo é imutável; somente o nome pode ser editado. */
export const updateClassroomPayloadSchema = classroomSchema.pick({
  name: true,
});

export type UpdateClassroomPayload = z.infer<
  typeof updateClassroomPayloadSchema
>;
