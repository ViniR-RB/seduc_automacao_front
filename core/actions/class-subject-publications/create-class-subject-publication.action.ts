"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type {
  ClassSubjectPublication,
  ClassSubjectPublicationPayload,
} from "@/schemas/class-subject-publications/class-subject-publication.schema";

export async function createClassSubjectPublicationAction(
  input: ClassSubjectPublicationPayload,
): Promise<ActionResult<ClassSubjectPublication>> {
  try {
    const response = await apiHttpClient.auth.post<ClassSubjectPublication>(
      "/api/class-subject-publications",
      {
        body: JSON.stringify(input),
        headers: { "Content-Type": "application/json" },
      },
    );

    updateTag("class-subject-publications");

    return { success: true, data: response.data };
  } catch (error) {
    return failureFrom(error);
  }
}
