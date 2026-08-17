"use server";

import { apiHttpClient } from "@/config/http-client";
import type { ClassSubjectPublicationSummary } from "@/schemas/class-subject-publications/class-subject-publication.schema";

export async function getClassSubjectPublicationsSummaryAction(
  classSubjectId: string,
): Promise<ClassSubjectPublicationSummary> {
  const params = new URLSearchParams({ classSubjectId });
  const response = await apiHttpClient.auth.get<ClassSubjectPublicationSummary>(
    `/api/class-subject-publications/summary?${params}`,
  );

  return response.data;
}
