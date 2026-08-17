"use server";

import { apiHttpClient } from "@/config/http-client";
import type { Pagination, PaginationQuery } from "@/interfaces/pagination";
import type { ClassSubjectListItem } from "@/schemas/class-subjects/class-subject.schema";

export type ClassSubjectsQuery = Partial<PaginationQuery> & {
  academicYearId?: string;
  classroomId?: string;
  schoolId?: string;
  subjectId?: string;
};

export async function listClassSubjectsAction(
  query: ClassSubjectsQuery = {},
): Promise<Pagination<ClassSubjectListItem>> {
  const params = new URLSearchParams();
  if (query.academicYearId) {
    params.set("academicYearId", query.academicYearId);
  }
  if (query.classroomId) params.set("classroomId", query.classroomId);
  if (query.subjectId) params.set("subjectId", query.subjectId);
  if (query.schoolId) params.set("schoolId", query.schoolId);
  if (query.order) params.set("order", query.order);
  if (query.page) params.set("page", String(query.page));
  if (query.take) params.set("take", String(query.take));

  const response = await apiHttpClient.auth.get<
    Pagination<ClassSubjectListItem>
  >(`/api/class-subjects?${params}`);

  return response.data;
}
