"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type {
  Classroom,
  UpdateClassroomPayload,
} from "@/schemas/classrooms/classroom.schema";

export async function updateClassroomAction(
  id: string,
  input: UpdateClassroomPayload,
): Promise<ActionResult<Classroom>> {
  try {
    const response = await apiHttpClient.auth.patch<Classroom>(
      `/api/classrooms/${encodeURIComponent(id)}`,
      {
        body: JSON.stringify({ name: input.name }),
        headers: { "Content-Type": "application/json" },
      },
    );

    updateTag("classrooms");

    return { success: true, data: response.data };
  } catch (error) {
    return failureFrom(error);
  }
}
