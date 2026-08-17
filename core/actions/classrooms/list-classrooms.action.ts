"use server";

import { apiHttpClient } from "@/config/http-client";
import type { Pagination, PaginationQuery } from "@/interfaces/pagination";
import type { Classroom } from "@/schemas/classrooms/classroom.schema";

export type ClassroomsQuery = Partial<PaginationQuery> & {
  name?: string;
  schoolId?: string;
};

export async function listClassroomsAction(
  query: ClassroomsQuery = {},
): Promise<Pagination<Classroom>> {
  const params = new URLSearchParams();
  if (query.name?.trim()) params.set("name", query.name.trim());
  if (query.order) params.set("order", query.order);
  if (query.page) params.set("page", String(query.page));
  if (query.schoolId) params.set("schoolId", query.schoolId);
  if (query.take) params.set("take", String(query.take));

  const response = await apiHttpClient.auth.get<Pagination<Classroom>>(
    `/api/classrooms?${params}`,
  );

  return response.data;
}
