"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type {
  AcademicYear,
  AcademicYearPayload,
} from "@/schemas/academic-years/academic-year.schema";

export async function createAcademicYearAction(
  input: AcademicYearPayload,
): Promise<ActionResult<AcademicYear>> {
  try {
    const response = await apiHttpClient.auth.post<AcademicYear>(
      "/api/academic-years",
      {
        body: JSON.stringify({
          idExternal: input.idExternal,
          name: input.name,
        }),
        headers: { "Content-Type": "application/json" },
      },
    );

    updateTag("academic-years");

    return { success: true, data: response.data };
  } catch (error) {
    return failureFrom(error);
  }
}
