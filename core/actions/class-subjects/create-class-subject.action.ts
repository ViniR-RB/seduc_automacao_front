"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import {
  type ClassSubject,
  type ClassSubjectPayload,
  classSubjectIdSchema,
} from "@/schemas/class-subjects/class-subject.schema";

type CreateClassSubjectResponse = {
  classSubjectId?: string;
  id?: string;
};

export async function createClassSubjectAction(
  input: ClassSubjectPayload,
): Promise<ActionResult<ClassSubject>> {
  try {
    const response = await apiHttpClient.auth.post<CreateClassSubjectResponse>(
      "/api/class-subjects",
      {
        body: JSON.stringify(input),
        headers: { "Content-Type": "application/json" },
      },
    );

    const classSubjectId = response.data.classSubjectId ?? response.data.id;
    const parsedClassSubjectId = classSubjectIdSchema.safeParse(classSubjectId);

    if (!parsedClassSubjectId.success) {
      return {
        success: false,
        message: "Não foi possível identificar o vínculo de disciplina criado.",
      };
    }

    updateTag("class-subjects");
    return {
      success: true,
      data: { classSubjectId: parsedClassSubjectId.data },
    };
  } catch (error) {
    return failureFrom(error);
  }
}
