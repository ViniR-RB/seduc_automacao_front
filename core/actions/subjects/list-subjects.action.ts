"use server";

import { apiHttpClient } from "@/config/http-client";
import type { Pagination, PaginationQuery } from "@/interfaces/pagination";
import type { Subject } from "@/schemas/subjects/subject.schema";

export type SubjectsQuery = Partial<PaginationQuery> & {
  name?: string;
};

export async function listSubjectsAction(
  query: SubjectsQuery = {},
): Promise<Pagination<Subject>> {
  const params = new URLSearchParams();
  if (query.name?.trim()) params.set("name", query.name.trim());
  if (query.order) params.set("order", query.order);
  if (query.page) params.set("page", String(query.page));
  if (query.take) params.set("take", String(query.take));

  const response = await apiHttpClient.auth.get<Pagination<Subject>>(
    `/api/subjects?${params}`,
  );

  return response.data;
}
