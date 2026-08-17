"use server";

import { apiHttpClient } from "@/config/http-client";
import type { ClassSubjectPublication } from "@/schemas/class-subject-publications/class-subject-publication.schema";

export async function listClassSubjectPublicationsAction(
  classSubjectId: string,
): Promise<ClassSubjectPublication[]> {
  const params = new URLSearchParams({ classSubjectId });
  const response = await apiHttpClient.auth.get<ClassSubjectPublication[]>(
    `/api/class-subject-publications?${params}`,
  );

  return response.data;
}
