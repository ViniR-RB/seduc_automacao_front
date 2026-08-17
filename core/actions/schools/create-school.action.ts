"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type { School, SchoolPayload } from "@/schemas/schools/school.schema";

export async function createSchoolAction(
  input: SchoolPayload,
): Promise<ActionResult<SchoolPayload>> {
  try {
    const response = await apiHttpClient.auth.post<School>("/api/schools", {
      body: JSON.stringify({ idExternal: input.idExternal, name: input.name }),
      headers: { "Content-Type": "application/json" },
    });

    updateTag("schools");

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return failureFrom(error);
  }
}
