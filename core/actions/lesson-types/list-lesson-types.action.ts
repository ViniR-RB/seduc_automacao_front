"use server";

import { apiHttpClient } from "@/config/http-client";
import type { Pagination, PaginationQuery } from "@/interfaces/pagination";
import type { LessonType } from "@/schemas/lesson-types/lesson-type.schema";

export type LessonTypesQuery = Partial<PaginationQuery>;

export async function listLessonTypesAction(
  query: LessonTypesQuery = {},
): Promise<Pagination<LessonType>> {
  const params = new URLSearchParams();
  if (query.order) params.set("order", query.order);
  if (query.page) params.set("page", String(query.page));
  if (query.take) params.set("take", String(query.take));

  const response = await apiHttpClient.auth.get<Pagination<LessonType>>(
    `/api/lesson-types?${params}`,
  );

  return response.data;
}
