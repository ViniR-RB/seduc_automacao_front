"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type {
  AcademicYear,
  UpdateAcademicYearPayload,
} from "@/schemas/academic-years/academic-year.schema";

export async function updateAcademicYearAction(
  id: string,
  input: UpdateAcademicYearPayload,
): Promise<ActionResult<AcademicYear>> {
  try {
    const response = await apiHttpClient.auth.patch<AcademicYear>(
      `/api/academic-years/${encodeURIComponent(id)}`,
      {
        body: JSON.stringify({ name: input.name }),
        headers: { "Content-Type": "application/json" },
      },
    );

    updateTag("academic-years");

    return { success: true, data: response.data };
  } catch (error) {
    return failureFrom(error);
  }
}
