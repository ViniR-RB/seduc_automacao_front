"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type {
  Classroom,
  CreateClassroomPayload,
} from "@/schemas/classrooms/classroom.schema";

export async function createClassroomAction(
  input: CreateClassroomPayload,
): Promise<ActionResult<Classroom>> {
  try {
    const response = await apiHttpClient.auth.post<Classroom>(
      "/api/classrooms",
      {
        body: JSON.stringify({
          idExternal: input.idExternal,
          name: input.name,
          schoolId: input.schoolId,
        }),
        headers: { "Content-Type": "application/json" },
      },
    );

    updateTag("classrooms");

    return { success: true, data: response.data };
  } catch (error) {
    return failureFrom(error);
  }
}
