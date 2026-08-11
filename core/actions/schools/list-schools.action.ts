"use server";

import { apiHttpClient } from "@/config/http-client";
import type { Pagination, PaginationQuery } from "@/interfaces/pagination";
import type { School, SchoolPayload } from "@/schemas/schools/school.schema";

export type SchoolsQuery = Partial<PaginationQuery> & {
  name?: string;
};

export async function listSchoolsAction(
  query: SchoolsQuery = {},
): Promise<Pagination<SchoolPayload>> {
  const params = new URLSearchParams();
  if (query.name?.trim()) params.set("name", query.name.trim());
  if (query.order) params.set("order", query.order);
  if (query.page) params.set("page", String(query.page));
  if (query.take) params.set("take", String(query.take));

  const response = await apiHttpClient.auth.get<Pagination<School>>(
    `/api/schools?${params}`,
  );

  return response.data;
}
