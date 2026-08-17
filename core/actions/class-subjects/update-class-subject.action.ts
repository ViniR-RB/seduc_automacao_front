"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type {
  ClassSubject,
  ClassSubjectPayload,
} from "@/schemas/class-subjects/class-subject.schema";

export async function updateClassSubjectAction(
  id: string,
  input: ClassSubjectPayload,
): Promise<ActionResult<ClassSubject>> {
  try {
    const response = await apiHttpClient.auth.patch<ClassSubject>(
      `/api/class-subjects/${encodeURIComponent(id)}`,
      {
        body: JSON.stringify({
          academicYearId: input.academicYearId,
          classroomId: input.classroomId,
          subjectId: input.subjectId,
        }),
        headers: { "Content-Type": "application/json" },
      },
    );

    updateTag("class-subjects");

    return { success: true, data: response.data };
  } catch (error) {
    return failureFrom(error);
  }
}
