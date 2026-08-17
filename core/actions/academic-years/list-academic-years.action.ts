"use server";

import { apiHttpClient } from "@/config/http-client";
import type { Pagination, PaginationQuery } from "@/interfaces/pagination";
import type { AcademicYear } from "@/schemas/academic-years/academic-year.schema";

export type AcademicYearsQuery = Partial<PaginationQuery> & {
  name?: string;
};

export async function listAcademicYearsAction(
  query: AcademicYearsQuery = {},
): Promise<Pagination<AcademicYear>> {
  const params = new URLSearchParams();
  if (query.name?.trim()) params.set("name", query.name.trim());
  if (query.order) params.set("order", query.order);
  if (query.page) params.set("page", String(query.page));
  if (query.take) params.set("take", String(query.take));

  const response = await apiHttpClient.auth.get<Pagination<AcademicYear>>(
    `/api/academic-years?${params}`,
  );

  return response.data;
}
