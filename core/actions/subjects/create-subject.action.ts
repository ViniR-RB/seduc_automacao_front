"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type {
  Subject,
  SubjectPayload,
} from "@/schemas/subjects/subject.schema";

export async function createSubjectAction(
  input: SubjectPayload,
): Promise<ActionResult<Subject>> {
  try {
    const response = await apiHttpClient.auth.post<Subject>("/api/subjects", {
      body: JSON.stringify({ idExternal: input.idExternal, name: input.name }),
      headers: { "Content-Type": "application/json" },
    });

    updateTag("subjects");
    return { success: true, data: response.data };
  } catch (error) {
    return failureFrom(error);
  }
}
